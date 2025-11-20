import { serve } from "https://deno.land/std@0.190.0/http/server.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

type Plan = "Basic" | "Professional" | "Enterprise"

const encodeForm = (data: Record<string, string | number | boolean>) =>
  Object.entries(data)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&")

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  try {
    const body = await req.json()
    const plan: Plan = body.plan
    let clientId: string | undefined = body.client_id
    const successUrl: string = body.success_url
    const cancelUrl: string = body.cancel_url
    const customerEmail: string | undefined = body.customer_email

    if (!plan || !successUrl || !cancelUrl) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    const secret = Deno.env.get("STRIPE_SECRET_KEY") ?? ""
    const priceBasic = Deno.env.get("STRIPE_PRICE_BASIC") ?? ""
    const priceProfessional = Deno.env.get("STRIPE_PRICE_PROFESSIONAL") ?? ""
    const priceEnterprise = Deno.env.get("STRIPE_PRICE_ENTERPRISE") ?? ""

    const priceMap: Record<Plan, string> = {
      Basic: priceBasic,
      Professional: priceProfessional,
      Enterprise: priceEnterprise,
    }
    const priceId = priceMap[plan]
    if (!secret || !priceId) {
      return new Response(JSON.stringify({ error: "Stripe not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }


    const payload = encodeForm({
      mode: "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
      "line_items[0][price]": priceId,
      "line_items[0][quantity]": 1,
      client_reference_id: clientId as string,
      ...(customerEmail ? { customer_email: customerEmail } : {}),
      "metadata[client_id]": clientId as string,
      "metadata[plan]": plan,
      "metadata[company_name]": body.company_name ?? "",
      "metadata[cnpj]": body.cnpj ?? "",
      "metadata[trade_name]": body.trade_name ?? "",
      "metadata[state_registration]": body.state_registration ?? "",
      "metadata[company_email]": body.company_email ?? "",
      "metadata[company_phone]": body.company_phone ?? "",
      "metadata[responsible_name]": body.responsible_name ?? "",
      "metadata[responsible_job_title]": body.responsible_job_title ?? "",
      "metadata[responsible_phone]": body.responsible_phone ?? "",
      "metadata[password_hash]": body.password_hash ?? "",
      "metadata[zip]": body.zip ?? "",
      "metadata[address]": body.address ?? "",
      "metadata[number]": body.number ?? "",
      "metadata[complement]": body.complement ?? "",
      "metadata[neighborhood]": body.neighborhood ?? "",
      "metadata[city]": body.city ?? "",
      "metadata[state]": body.state ?? "",
      "metadata[custom_url]": body.custom_url ?? "",
    })

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: payload,
    })

    const data = await res.json()
    if (!res.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || "Stripe error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    return new Response(JSON.stringify({ id: data.id, url: data.url, client_id: clientId }), {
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
