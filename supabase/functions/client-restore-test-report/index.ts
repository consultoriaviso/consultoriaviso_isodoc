import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders })
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const resendKey = Deno.env.get('RESEND_API_KEY') || ''
    const adminEmail = Deno.env.get('SAAS_ADMIN_EMAIL') || 'consultoriaviso@gmail.com'
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json().catch(() => ({}))
    const bucket = 'backups'
    const { data: clients } = await supabase.from('clients').select('id, name').limit(1000)
    const list = clients || []
    const reports: Array<any> = []

    for (const c of list) {
      try {
        const { data: items } = await supabase.storage.from(bucket).list(c.id, { limit: 100, search: 'backup-' })
        const sorted = (items || []).sort((a: any, b: any) => (a.created_at || a.name).localeCompare(b.created_at || b.name))
        const latest = sorted[sorted.length - 1]
        if (!latest) { reports.push({ client_id: c.id, ok: false, message: 'no backups' }); continue }
        const key = `${c.id}/${latest.name}`
        const { data: file } = await supabase.storage.from(bucket).download(key)
        if (!file) { reports.push({ client_id: c.id, ok: false, message: 'download failed' }); continue }
        const text = await file.text()
        const parsed = JSON.parse(text)
        const counts: Record<string, number> = {}
        for (const t of Object.keys(parsed?.data || {})) {
          counts[t] = Array.isArray(parsed.data[t]) ? parsed.data[t].length : 0
        }
        const ts = new Date().toISOString().replace(/[:.]/g, '-')
        const reportKey = `${c.id}/restore-test-${ts}.json`
        const reportPayload = { client_id: c.id, backup_key: key, counts, created_at: new Date().toISOString() }
        await supabase.storage.from(bucket).upload(reportKey, new Blob([JSON.stringify(reportPayload)], { type: 'application/json' }), { upsert: true })
        reports.push({ client_id: c.id, ok: true, counts })
      } catch (e) {
        reports.push({ client_id: c.id, ok: false, message: String(e) })
      }
    }

    if (resendKey) {
      const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">` +
        `<h3>Relatório de Teste de Restauração</h3>` +
        `<p>${new Date().toLocaleString()}</p>` +
        `<pre>${JSON.stringify(reports, null, 2)}</pre>` +
        `</div>`
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({ from: 'no-reply@app.isodoc.com.br', to: adminEmail, subject: 'Relatório mensal de teste de restauração', html })
      })
    }

    return new Response(JSON.stringify({ ok: true, reports }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
