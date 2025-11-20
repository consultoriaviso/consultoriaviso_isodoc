import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders })
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    let client_id = (body.client_id ?? '').toString()
    const client_slug = (body.client_slug ?? '').toString()

    if (!client_id && client_slug) {
      const { data: c } = await supabase.from('clients').select('id').eq('url_personalizada', client_slug).maybeSingle()
      client_id = (c as any)?.id || ''
    }
    if (!client_id) {
      return new Response(JSON.stringify({ error: 'missing client_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Preservar apenas o usuário master
    const { data: masters } = await supabase.from('users_auth').select('id').eq('client_id', client_id).eq('role', 'master')
    const masterIds = (masters || []).map((m: any) => m.id)

    // Apagar usuários não-master
    await supabase.from('users_auth').delete().eq('client_id', client_id).neq('role', 'master')

    // Zerar dados em tabelas operacionais comuns (adapte conforme existir)
    const tables = [
      'documents', 'audits', 'kpis', 'incidents', 'non_conformities', 'trainings',
      'suppliers', 'equipment', 'calibrations', 'risks', 'processes',
    ]
    for (const t of tables) {
      try { await supabase.from(t).delete().eq('client_id', client_id) } catch (_) {}
    }

    // Limpar branding
    await supabase.from('clients').update({ brand_logo_url: null }).eq('id', client_id)

    return new Response(JSON.stringify({ ok: true, client_id, preserved_masters: masterIds.length }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
