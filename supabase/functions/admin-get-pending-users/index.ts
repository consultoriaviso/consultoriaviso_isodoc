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

    const { data, error } = await supabase
      .from('users_auth')
      .select('id, username, email, active, email_verified_at, account_status, invite_status, invite_sent_at')
      .or('email_verified_at.is.null,account_status.neq.active')
      .order('created_at', { ascending: false })

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    return new Response(JSON.stringify({ users: data || [] }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  }
})

