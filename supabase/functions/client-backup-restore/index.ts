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
    const adminEmail = Deno.env.get("SAAS_ADMIN_EMAIL") || "consultoriaviso@gmail.com"
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json().catch(() => ({}))
    const clientId: string | undefined = body.client_id
    const key: string | undefined = body.key
    if (!clientId || !key) {
      return new Response(JSON.stringify({ error: 'client_id and key required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const bucket = 'backups'
    const { data: file } = await supabase.storage.from(bucket).download(key)
    if (!file) return new Response(JSON.stringify({ error: 'backup not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    const text = await file.text()
    const parsed = JSON.parse(text)
    const tables = parsed?.data || {}

    // restore sequence: contacts/users/transactions depend on client
    // clients
    if (Array.isArray(tables.clients) && tables.clients.length > 0) {
      const clientRow = tables.clients[0]
      await supabase.from('clients').upsert({ ...clientRow, id: clientId }, { onConflict: 'id' })
    }

    // contacts
    if (Array.isArray(tables.client_contacts)) {
      await supabase.from('client_contacts').delete().eq('client_id', clientId)
      if (tables.client_contacts.length > 0) {
        const rows = tables.client_contacts.map((r: any) => ({ ...r, client_id: clientId }))
        await supabase.from('client_contacts').insert(rows)
      }
    }

    // users (exclude admin account)
    if (Array.isArray(tables.users_auth)) {
      await supabase.from('users_auth').delete().eq('client_id', clientId).neq('email', adminEmail)
      const rows = tables.users_auth
        .filter((r: any) => r.email !== adminEmail)
        .map((r: any) => ({ ...r, client_id: clientId }))
      if (rows.length > 0) {
        await supabase.from('users_auth').insert(rows)
      }
    }

    // payment transactions
    if (Array.isArray(tables.payment_transactions)) {
      await supabase.from('payment_transactions').delete().eq('client_id', clientId)
      const rows = tables.payment_transactions.map((r: any) => ({ ...r, client_id: clientId }))
      if (rows.length > 0) await supabase.from('payment_transactions').insert(rows)
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
