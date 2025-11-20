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

    const { id } = await req.json()
    if (!id) return new Response(JSON.stringify({ error: "Missing id" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }})

    let userData: any = null
    const { data, error } = await supabase
      .from('users_auth')
      .select('id, username, full_name, email, role, active, created_at')
      .eq('id', id)
      .single()

    if (error) {
      // Tentar buscar no auth se não encontrar em users_auth
      try {
        const { data: authRes } = await supabase.auth.admin.getUserById(id)
        const authUser = (authRes as any)?.user
        if (authUser) {
          userData = {
            id: authUser.id,
            username: authUser.user_metadata?.name || authUser.email || authUser.id,
            full_name: authUser.user_metadata?.name || null,
            email: authUser.email,
            role: 'user',
            active: true,
            created_at: authUser.created_at,
            email_verified_at: authUser.email_confirmed_at || null,
            first_login_at: null,
            account_status: 'active',
          }
        }
      } catch (_) {}
    } else {
      userData = data
    }

    const user = userData ? {
      id: userData.id,
      username: userData.username,
      full_name: userData.full_name,
      email: userData.email,
      role: userData.role,
      active: userData.active,
      created_at: userData.created_at,
      email_verified_at: null,
      first_login_at: null,
      account_status: 'active',
    } : null

    return new Response(JSON.stringify({ user }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  }
})
