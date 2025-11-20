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
    const client_slug = (body.client_slug ?? '').toString().trim()
    const email = (body.email ?? '').toString().trim().toLowerCase()
    const password = (body.password ?? '').toString()

    if (!client_slug || !email || !password) {
      return new Response(JSON.stringify({ error: 'missing client_slug, email or password' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: client } = await supabase
      .from('clients')
      .select('id, nome_fantasia')
      .eq('url_personalizada', client_slug)
      .maybeSingle()
    const client_id = (client as any)?.id
    if (!client_id) {
      return new Response(JSON.stringify({ error: 'client_not_found' }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Ensure users_auth mapping exists
    const { data: ua } = await supabase
      .from('users_auth')
      .select('id')
      .eq('email', email)
      .eq('client_id', client_id)
      .maybeSingle()
    if (!ua) {
      await supabase
        .from('users_auth')
        .insert({ email, username: email, role: 'master', client_id, active: true })
    }

    // Create or update Supabase Auth user
    try {
      const { data: created } = await (supabase.auth as any).admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { role: 'master', client_id }
      })
      if (!created?.user) {
        throw new Error('createUser returned no user')
      }
    } catch (_) {
      // If exists, update
      const { data: list } = await (supabase.auth as any).admin.listUsers({
        email
      })
      const user = (list?.users || []).find((u: any) => u.email?.toLowerCase() === email)
      if (user) {
        await (supabase.auth as any).admin.updateUserById(user.id, {
          password,
          email_confirm: true,
          user_metadata: { role: 'master', client_id }
        })
      } else {
        throw new Error('auth_user_not_found')
      }
    }

    return new Response(JSON.stringify({ ok: true, email, client_id }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
