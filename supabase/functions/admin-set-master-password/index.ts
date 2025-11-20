import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

const toHex = (ab: ArrayBuffer) => Array.from(new Uint8Array(ab)).map(b=>b.toString(16).padStart(2,'0')).join('')

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders })
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    let client_id = (body.client_id ?? '').toString()
    const client_slug = (body.client_slug ?? '').toString()
    const new_password = (body.new_password ?? '').toString().trim()

    if (!client_id && client_slug) {
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('url_personalizada', client_slug)
        .maybeSingle()
      client_id = (client as any)?.id || ''
    }

    if (!client_id || !new_password) {
      return new Response(JSON.stringify({ error: 'missing client_id or new_password' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const encoder = new TextEncoder()
    const hashHex = toHex(await crypto.subtle.digest('SHA-256', encoder.encode(new_password)))

    const { data: userRow, error: findErr } = await supabase
      .from('users_auth')
      .select('id, email')
      .eq('client_id', client_id)
      .eq('role', 'master')
      .limit(1)
      .maybeSingle()

    if (findErr) {
      return new Response(JSON.stringify({ error: findErr.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (!userRow) {
      return new Response(JSON.stringify({ error: 'master user not found for client' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { error: updErr } = await supabase
      .from('users_auth')
      .update({ password_hash: hashHex, active: true, account_status: 'active', email_verified_at: new Date().toISOString() })
      .eq('id', userRow.id)

    if (updErr) {
      return new Response(JSON.stringify({ error: updErr.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    return new Response(JSON.stringify({ ok: true, user_id: userRow.id, email: userRow.email }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
