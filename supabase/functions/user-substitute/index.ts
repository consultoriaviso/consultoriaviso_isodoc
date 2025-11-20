import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders })
  }
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const prevId = body.previous_user_id as string
    const newId = body.new_user_id as string
    const reason = (body.reason as string) || ""

    if (!prevId || !newId) {
      return new Response(JSON.stringify({ error: "Missing user ids" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    const { data: prev, error: prevErr } = await supabase
      .from("users_auth")
      .select("id,email,username")
      .eq("id", prevId)
      .single()
    if (prevErr || !prev) {
      return new Response(JSON.stringify({ error: prevErr?.message || "Previous user not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    const previousEmail = prev.email as string
    const emailParts = previousEmail.split("@")
    const archivedEmail = `${emailParts[0]}.old@${emailParts[1]}`

    const { error: deactivateErr } = await supabase
      .from("users_auth")
      .update({ active: false, email: archivedEmail, updated_at: new Date().toISOString() })
      .eq("id", prevId)
    if (deactivateErr) {
      return new Response(JSON.stringify({ error: deactivateErr.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    const { error: attachErr } = await supabase
      .from("users_auth")
      .update({ email: previousEmail, active: true, updated_at: new Date().toISOString() })
      .eq("id", newId)
    if (attachErr) {
      return new Response(JSON.stringify({ error: attachErr.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    const { error: logErr } = await supabase
      .from("email_substitutions")
      .insert({ previous_user_id: prevId, new_user_id: newId, email: previousEmail, reason, substituted_at: new Date().toISOString() })
    if (logErr) {
      return new Response(JSON.stringify({ error: logErr.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  }
})

