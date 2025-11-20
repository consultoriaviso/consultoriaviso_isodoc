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

    const body = await req.json()
    const client_id = (body.client_id ?? '').toString()
    const update_payload = (body.update_payload ?? {}) as Record<string, unknown>
    const contacts = (body.contacts ?? []) as Array<any>

    if (!client_id) {
      return new Response(JSON.stringify({ error: 'missing client_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Normalize payload keys
    const up: Record<string, unknown> = { ...update_payload }
    if (up['plan'] && !up['plano']) up['plano'] = up['plan']

    const { error: updErr } = await supabase
      .from('clients')
      .update(up)
      .eq('id', client_id)

    if (updErr) {
      return new Response(JSON.stringify({ error: updErr.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Update contacts: simple replace strategy (delete then insert) to avoid RLS recursion
    if (Array.isArray(contacts)) {
      await supabase.from('client_contacts').delete().eq('client_id', client_id)
      if (contacts.length > 0) {
        const rows = contacts.map((c) => ({
          client_id,
          nome: c.nome,
          telefone: c.telefone || null,
          email: c.email,
          cargo: c.cargo || null,
          is_master: !!c.is_master,
        }))
        const { error: insErr } = await supabase.from('client_contacts').insert(rows)
        if (insErr) {
          return new Response(JSON.stringify({ error: insErr.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
        }
      }
    }

    const { data: updated } = await supabase
      .from('clients')
      .select('*')
      .eq('id', client_id)
      .maybeSingle()

    return new Response(JSON.stringify({ ok: true, updated }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
