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

    const { token } = await req.json()
    if (!token) return new Response(JSON.stringify({ error: "Missing token" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }})

    const { data: user, error: selErr } = await supabase
      .from('users_auth')
      .select('id, email, invite_expires_at')
      .eq('invite_token', token)
      .single()
    if (selErr || !user) return new Response(JSON.stringify({ error: selErr?.message || 'Invalid token' }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" }})

    if (user.invite_expires_at && new Date(user.invite_expires_at).getTime() < Date.now()) {
      return new Response(JSON.stringify({ error: 'Token expired' }), { status: 410, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    const { error: updErr } = await supabase
      .from('users_auth')
      .update({ email_verified_at: new Date().toISOString(), account_status: 'active', invite_token: null, invite_expires_at: null })
      .eq('id', user.id)
    if (updErr) return new Response(JSON.stringify({ error: updErr.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})

    return new Response(JSON.stringify({ success: true, email: user.email }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  }
})

