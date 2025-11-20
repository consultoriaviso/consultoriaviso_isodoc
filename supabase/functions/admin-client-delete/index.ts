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

    const { client_id, force } = await req.json()
    if (!client_id) return new Response(JSON.stringify({ error: 'missing client_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const deps: Record<string, number> = { contacts: 0, users: 0 }
    const { data: cts } = await supabase.from('client_contacts').select('id').eq('client_id', client_id)
    deps.contacts = (cts || []).length
    const { data: us } = await supabase.from('users_auth').select('id').eq('client_id', client_id)
    deps.users = (us || []).length

    const total = Object.values(deps).reduce((a,b)=>a+b,0)
    if (total > 0) {
      if (force) {
        await supabase.from('client_contacts').delete().eq('client_id', client_id)
        await supabase.from('users_auth').delete().eq('client_id', client_id)
        const { error: delErr2 } = await supabase.from('clients').delete().eq('id', client_id)
        if (delErr2) return new Response(JSON.stringify({ error: delErr2.message }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
        return new Response(JSON.stringify({ ok: true, deleted: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const candidates = ['inactive','inativo','suspended','disabled','pendente','pending']
      let applied: string | null = null
      for (const st of candidates) {
        const { error: tryErr } = await supabase
          .from('clients')
          .update({ status: st })
          .eq('id', client_id)
        if (!tryErr) { applied = st; break }
      }
      if (!applied) {
        return new Response(JSON.stringify({ error: 'clients_status_check', action: 'suspend', details: deps }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      return new Response(JSON.stringify({ ok: true, suspended: true, status: applied, details: deps }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    await supabase.from('client_contacts').delete().eq('client_id', client_id)
    const { error: delErr } = await supabase.from('clients').delete().eq('id', client_id)
    if (delErr) return new Response(JSON.stringify({ error: delErr.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    return new Response(JSON.stringify({ ok: true, deleted: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
