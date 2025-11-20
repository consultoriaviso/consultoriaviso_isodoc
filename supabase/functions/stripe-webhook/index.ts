import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import Stripe from "https://esm.sh/stripe@12.18.0?target=deno"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders })
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 })
  }

  const secretKey = Deno.env.get("STRIPE_SECRET_KEY") ?? ""
  const webhookSecretSingle = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? ""
  const webhookSecretsList = (Deno.env.get("STRIPE_WEBHOOK_SECRETS") ?? "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean)
  const stripe = new Stripe(secretKey, { apiVersion: "2024-09-30.acacia" })

  const payload = await req.text()
  const sig = req.headers.get("stripe-signature") ?? ""
  const skipSig = (Deno.env.get("STRIPE_SKIP_SIGNATURE") ?? "false").toLowerCase() === "true"

  const tryConstruct = (secret: string) => {
    try {
      return stripe.webhooks.constructEvent(payload, sig, secret)
    } catch (_) {
      return null
    }
  }

  let event = skipSig ? (() => { try { return JSON.parse(payload) } catch { return null } })() : tryConstruct(webhookSecretSingle)
  if (!event && webhookSecretsList.length) {
    for (const secret of webhookSecretsList) {
      event = skipSig ? (() => { try { return JSON.parse(payload) } catch { return null } })() : tryConstruct(secret)
      if (event) break
    }
  }

  try {
    if (!event) throw new Error("Invalid webhook signature for all configured secrets")

    if (event.type === "checkout.session.completed") {
      const session: any = event.data.object
      const clientId = session.metadata?.client_id || session.client_reference_id
      const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
      const supabase = createClient(supabaseUrl, serviceKey)

      if (clientId) {
        await supabase
          .from("payment_transactions")
          .upsert({
            client_id: clientId,
            amount: session.amount_total ? session.amount_total / 100 : null,
            status: "approved",
            description: "Stripe Checkout",
            external_reference: clientId,
            webhook_data: session,
            processed_at: new Date().toISOString(),
          }, { onConflict: "external_reference" })

        const companyName = session.metadata?.company_name ?? null
        const cnpj = session.metadata?.cnpj ?? null
        const tradeName = session.metadata?.trade_name ?? null
        const stateRegistration = session.metadata?.state_registration ?? null
        const companyEmail = session.metadata?.company_email ?? null
        const companyPhone = session.metadata?.company_phone ?? null
        const addrZip = session.metadata?.zip ?? null
        const addrAddress = session.metadata?.address ?? null
        const addrNumber = session.metadata?.number ?? null
        const addrComplement = session.metadata?.complement ?? null
        const addrNeighborhood = session.metadata?.neighborhood ?? null
        const addrCity = session.metadata?.city ?? null
        const addrState = session.metadata?.state ?? null
        const slugify = (s: string | null) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')

        await supabase
          .from("clients")
          .upsert({
            id: clientId,
            name: companyName,
            nome_fantasia: tradeName ?? companyName,
            cnpj,
            inscricao_estadual: stateRegistration,
            email: companyEmail,
            phone: companyPhone,
            endereco_cep: addrZip,
            endereco_logradouro: addrAddress,
            endereco_numero: addrNumber,
            endereco_complemento: addrComplement,
            endereco_bairro: addrNeighborhood,
            endereco_cidade: addrCity,
            endereco_estado: addrState,
            url_personalizada: session.metadata?.custom_url ?? slugify(tradeName ?? companyName ?? ''),
            plano: session.metadata?.plan ?? null,
            status: 'active',
            subscription_status: "active",
            payment_status: "paid",
            last_payment_date: new Date().toISOString(),
          }, { onConflict: "id" })

        const responsibleEmail = session.customer_details?.email || session.customer_email || null
        const responsibleName = session.metadata?.responsible_name ?? null
        const responsibleJobTitle = session.metadata?.responsible_job_title ?? null
        const responsiblePhone = session.metadata?.responsible_phone ?? null
        const passwordHash = session.metadata?.password_hash ?? null

        // Ensure contact exists
        if (responsibleEmail) {
          await supabase
            .from("client_contacts")
            .upsert({
              client_id: clientId,
              nome: responsibleName ?? responsibleEmail,
              cargo: responsibleJobTitle ?? null,
              email: responsibleEmail,
              telefone: responsiblePhone ?? null,
              is_master: true,
            }, { onConflict: "client_id,email" })
        }

        // Ensure master user exists and activate
        if (responsibleEmail && passwordHash) {
          const { data: existing } = await supabase
            .from("users_auth")
            .select("id")
            .eq("email", responsibleEmail)
            .eq("client_id", clientId)
            .single()

          if (!existing) {
            await supabase
              .from("users_auth")
              .insert({
                username: responsibleEmail,
                email: responsibleEmail,
                password_hash: passwordHash,
                role: "master",
                active: true,
                account_status: "active",
                email_verified_at: new Date().toISOString(),
                client_id: clientId,
              })
          } else {
            await supabase
              .from("users_auth")
              .update({ account_status: "active", active: true, email_verified_at: new Date().toISOString() })
              .eq("client_id", clientId)
          }

        }

        // Send credentials email via Resend
        const { data: user } = await supabase
          .from("users_auth")
          .select("email")
          .eq("client_id", clientId)
          .eq("role", "master")
          .single()

        const resendKey = Deno.env.get("RESEND_API_KEY") ?? ""
        const appBase = Deno.env.get("APP_BASE_URL") ?? new URL(session.success_url).origin
        if (resendKey && user?.email) {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: "no-reply@app.isodoc.com.br",
              to: user.email,
              subject: "ISODOC - Acesso liberado",
              html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
                <h2 style="color:#111;margin:0 0 8px 0">Bem-vindo ao ISODOC</h2>
                <p>Seu pagamento foi confirmado e sua conta foi ativada para <strong>${tradeName ?? companyName ?? "sua empresa"}</strong>.</p>
                <p>Faça login com o e-mail <strong>${user.email}</strong>. Você definiu sua senha no cadastro.<br/>Se precisar redefinir, use a opção "Esqueci minha senha".</p>
                <p><a href="${new URL('/auth', session.success_url).toString()}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none" target="_blank">Entrar no ISODOC</a></p>
                <p style="margin-top:12px">Acesse diretamente o painel da empresa:</p>
                <p><a href="${new URL('/dashboard', appBase).toString()}" style="display:inline-block;background:#16a34a;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none" target="_blank">Ir para o Painel</a></p>
              </div>`,
            }),
          })
        }
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
