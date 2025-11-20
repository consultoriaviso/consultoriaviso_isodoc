import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
}

const normalizeEmail = (email: string) =>
  email.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders })
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const client_id = (body.client_id ?? '').toString()
    const client_slug = (body.client_slug ?? '').toString()

    let targetClientId = client_id
    if (!targetClientId && client_slug) {
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('url_personalizada', client_slug)
        .maybeSingle()
      targetClientId = (client as any)?.id || ''
    }

    if (!targetClientId) {
      return new Response(JSON.stringify({ error: 'missing client_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: masterUser } = await supabase
      .from('users_auth')
      .select('id, email, username')
      .eq('client_id', targetClientId)
      .eq('role', 'master')
      .maybeSingle()

    const { data: masterContact } = await supabase
      .from('client_contacts')
      .select('id, email')
      .eq('client_id', targetClientId)
      .eq('is_master', true)
      .maybeSingle()

    const currentEmail = masterUser?.email || masterContact?.email || ''
    if (!currentEmail) {
      return new Response(JSON.stringify({ error: 'master_email_not_found' }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const normalized = normalizeEmail(currentEmail)
    if (normalized === currentEmail) {
      return new Response(JSON.stringify({ ok: true, email: normalized, updated: false }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Update users_auth
    await supabase
      .from('users_auth')
      .update({ email: normalized, username: normalized })
      .eq('client_id', targetClientId)
      .eq('role', 'master')

    // Update client_contacts
    await supabase
      .from('client_contacts')
      .update({ email: normalized })
      .eq('client_id', targetClientId)
      .eq('is_master', true)

    return new Response(JSON.stringify({ ok: true, email: normalized, updated: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
