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
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json().catch(() => ({}))
    let clientId: string | undefined = body.client_id
    const email: string | undefined = body.email

    if (!clientId && email) {
      const { data: user } = await supabase.from('users_auth').select('client_id').eq('email', email).limit(1).single()
      clientId = user?.client_id as string | undefined
    }
    if (!clientId) {
      return new Response(JSON.stringify({ error: 'client_id or email required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const tables: Record<string, any> = {}
    const safeSelect = async (table: string, filter?: { column: string, value: any }) => {
      try {
        const q = supabase.from(table).select('*')
        const { data } = filter ? await q.eq(filter.column, filter.value) : await q.eq('id', clientId)
        tables[table] = data || []
      } catch (_) {
        tables[table] = []
      }
    }

    await safeSelect('clients')
    await safeSelect('client_contacts', { column: 'client_id', value: clientId })
    await safeSelect('users_auth', { column: 'client_id', value: clientId })
    await safeSelect('payment_transactions', { column: 'client_id', value: clientId })

    const manifest = { created_at: new Date().toISOString(), client_id: clientId, tables: Object.keys(tables) }
    const payload = { manifest, data: tables }

    const bucket = 'backups'
    // ensure bucket exists
    try { await (supabase as any).storage.createBucket(bucket, { public: false }) } catch (_) {}

    const ts = new Date().toISOString().replace(/[:.]/g, '-')
    const key = `${clientId}/backup-${ts}.json`
    const { error: upErr } = await supabase.storage.from(bucket).upload(key, new Blob([JSON.stringify(payload)], { type: 'application/json' }), { upsert: true })
    if (upErr) {
      return new Response(JSON.stringify({ error: upErr.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(key)
    // optional notification via Resend
    try {
      const resendKey = Deno.env.get('RESEND_API_KEY')
      const appBase = Deno.env.get('APP_BASE_URL') || supabaseUrl
      if (resendKey) {
        let toEmail: string | null = null
        const { data: contact } = await supabase.from('client_contacts').select('email').eq('client_id', clientId).not('email','is',null).limit(1).single()
        toEmail = contact?.email || null
        if (!toEmail) {
          const { data: user } = await supabase.from('users_auth').select('email').eq('client_id', clientId).limit(1).single()
          toEmail = user?.email || null
        }
        if (toEmail) {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
            body: JSON.stringify({
              from: 'no-reply@app.isodoc.com.br',
              to: toEmail,
              subject: 'Backup criado com sucesso',
              html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">\n<p>Backup realizado para o cliente ${clientId}.</p>\n<p>Baixar: <a href="${pub.publicUrl}" target="_blank">${pub.publicUrl}</a></p>\n<p>Acesse o painel: <a href="${new URL('/dashboard', appBase).toString()}" target="_blank">Dashboard</a></p>\n</div>`
            })
          })
        }
      }
    } catch (_) {}

    return new Response(JSON.stringify({ ok: true, key, url: pub.publicUrl }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
