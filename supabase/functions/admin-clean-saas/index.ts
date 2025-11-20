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

    const { data: clients, error: clientsErr } = await supabase
      .from('clients')
      .select('id')

    if (clientsErr) {
      return new Response(JSON.stringify({ error: clientsErr.message }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const clientIds = (clients || []).map(c => c.id)
    const result: Record<string, number> = {}

    if (clientIds.length > 0) {
      const inFilter = clientIds
      // payment transactions
      const { error: payErr } = await supabase.from('payment_transactions').delete().in('client_id', inFilter)
      if (payErr) throw payErr
      result.payment_transactions = clientIds.length

      // client contacts
      const { error: ccErr } = await supabase.from('client_contacts').delete().in('client_id', inFilter)
      if (ccErr) throw ccErr
      result.client_contacts = clientIds.length

      // profiles
      const { error: profErr } = await supabase.from('profiles').delete().in('client_id', inFilter)
      if (profErr) throw profErr
      result.profiles = clientIds.length

      // users_auth (exclude SaaS admin)
      const { error: usersErr } = await supabase
        .from('users_auth')
        .delete()
        .in('client_id', inFilter)
        .neq('email', adminEmail)
      if (usersErr) throw usersErr
      result.users_auth = clientIds.length

      // subscriptions if exists
      try {
        const { error: subsErr } = await supabase.from('subscriptions').delete().in('client_id', inFilter)
        if (subsErr) {
          // ignore if table not present
        } else {
          result.subscriptions = clientIds.length
        }
      } catch (_) {}

      // finally clients
      const { error: delClientsErr } = await supabase.from('clients').delete().in('id', inFilter)
      if (delClientsErr) throw delClientsErr
      result.clients = clientIds.length
    }

    return new Response(JSON.stringify({ cleared: result, client_count: clientIds.length }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
