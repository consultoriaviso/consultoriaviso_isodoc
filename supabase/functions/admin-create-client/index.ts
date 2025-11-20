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
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 })
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const email: string = body.email
    const companyName: string = body.company_name ?? ""
    const cnpj: string = body.cnpj ?? ""

    if (!email) {
      return new Response(JSON.stringify({ error: "Missing email" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    const { data: user, error: userError } = await supabase
      .from("users_auth")
      .select("id, email")
      .eq("email", email)
      .single()

    let resolvedUser = user
    if (userError || !user) {
      const passwordHash: string | undefined = body.password_hash
      if (!passwordHash) {
        return new Response(JSON.stringify({ error: "User not found and no password_hash provided" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
      }
      const { data: created, error: createErr } = await supabase
        .from("users_auth")
        .insert({ username: email, email, password_hash: passwordHash, role: "master", active: true })
        .select("id, email")
        .single()
      if (createErr || !created) {
        return new Response(JSON.stringify({ error: createErr?.message || "Failed to create user" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
      }
      resolvedUser = created
    }

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .insert({
        name: companyName || "Cliente",
        nome_fantasia: companyName || "Cliente",
        cnpj,
        subscription_status: "active",
        payment_status: "paid",
      })
      .select()
      .single()

    if (clientError) {
      return new Response(JSON.stringify({ error: clientError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    await supabase
      .from("users_auth")
      .update({ role: "master", active: true, account_status: "active", client_id: client.id })
      .eq("id", resolvedUser.id)

    await supabase
      .from("client_contacts")
      .insert({ client_id: client.id, nome: "Administrador", email, cargo: "Master", is_master: true })

    return new Response(JSON.stringify({ client_id: client.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
