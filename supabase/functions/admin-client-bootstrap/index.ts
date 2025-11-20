import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
}

const toHex = (ab: ArrayBuffer) => Array.from(new Uint8Array(ab)).map(b=>b.toString(16).padStart(2,'0')).join('')

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders })
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const appBase = Deno.env.get("APP_BASE_URL") || "https://app.isodoc.com.br"
    const resendKey = Deno.env.get("RESEND_API_KEY") || ""
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const name = (body.name ?? '').toString()
    const trade_name = (body.trade_name ?? '').toString()
    const plan = (body.plan ?? '').toString()
    const email = (body.email ?? '').toString()
    const password = (body.password ?? '').toString()
    const cnpj = (body.cnpj ?? '').toString()
    const custom_url = (body.custom_url ?? '').toString()
    const master_name = (body.master_name ?? '').toString()
    const data_vencimento_raw = (body.data_vencimento ?? '').toString()

    if (!name || !email) {
      return new Response(JSON.stringify({ error: 'missing fields' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')
    let url_personalizada = custom_url ? slugify(custom_url) : slugify(trade_name || name)
    try {
      const { data: exists } = await supabase.from('clients').select('id').eq('url_personalizada', url_personalizada).limit(1)
      if (Array.isArray(exists) && exists.length > 0) {
        url_personalizada = `${url_personalizada}-${crypto.randomUUID().slice(0,6)}`
      }
    } catch (_) {}
    const tempPassword = password || Math.random().toString(36).slice(2, 10)
    const encoder = new TextEncoder()
    const hashHex = toHex(await crypto.subtle.digest('SHA-256', encoder.encode(tempPassword)))

    const client_id = crypto.randomUUID()

    // Buscar dados do plano para definir limites e preço
    let usuarios_inclusos = 1
    let preco_mensal = 0
    try {
      const { data: planRow } = await supabase
        .from('subscription_plans')
        .select('usuarios_inclusos, preco_mensal')
        .eq('nome', plan)
        .eq('ativo', true)
        .limit(1)
        .single()
      if (planRow) {
        usuarios_inclusos = Number((planRow as any).usuarios_inclusos) || 1
        preco_mensal = Number((planRow as any).preco_mensal) || 0
      }
    } catch (_) {}

    // Definir status conforme preço do plano
    const isFreePlan = preco_mensal === 0
    const subscription_status = isFreePlan ? 'active' : 'pending_payment'
    const payment_status = isFreePlan ? 'paid' : 'pending'
    const account_status = isFreePlan ? 'active' : 'pending_activation'
    const data_vencimento = data_vencimento_raw ? new Date(data_vencimento_raw) : undefined

    const { error: clientErr } = await supabase
      .from('clients')
      .upsert({
        id: client_id,
        name,
        nome_fantasia: trade_name || name,
        cnpj: cnpj || null,
        url_personalizada,
        plano: plan || null,
        data_vencimento: data_vencimento ? data_vencimento.toISOString().slice(0,10) : null,
        usuarios_liberados: usuarios_inclusos,
        status: 'active',
        subscription_status,
        payment_status,
        last_payment_date: isFreePlan ? new Date().toISOString() : null,
        next_billing_date: isFreePlan && data_vencimento ? data_vencimento.toISOString().slice(0,10) : null,
      }, { onConflict: 'id' })
    if (clientErr) return new Response(JSON.stringify({ error: clientErr.message }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    await supabase.from('client_contacts').delete().eq('client_id', client_id).eq('email', email)
    const { error: contactErr } = await supabase
      .from('client_contacts')
      .insert({
        client_id,
        nome: master_name || trade_name || name,
        email,
        is_master: true,
      })
    if (contactErr) return new Response(JSON.stringify({ error: contactErr.message }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    await supabase.from('users_auth').delete().eq('email', email).eq('client_id', client_id)
    const { error: userErr } = await supabase
      .from('users_auth')
      .insert({
        username: email,
        email,
        password_hash: hashHex,
        role: 'master',
        active: isFreePlan,
        account_status,
        email_verified_at: new Date().toISOString(),
        client_id,
      })
    if (userErr) return new Response(JSON.stringify({ error: userErr.message }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    if (resendKey && isFreePlan) {
      const loginUrl = new URL(`/auth?tenant=${url_personalizada}`, appBase).toString()
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({
          from: 'no-reply@app.isodoc.com.br',
          to: email,
          subject: 'ISODOC - Acesso master',
          html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
            <h2>Bem-vindo ao ISODOC</h2>
            <p>Conta ativada para <strong>${trade_name || name}</strong>.</p>
            <p>URL personalizada: ${url_personalizada}</p>
            <p>Usuário: ${email}</p>
            <p>Senha temporária: ${tempPassword}</p>
            <p><a href="${loginUrl}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none" target="_blank">Entrar</a></p>
          </div>`
        })
      })
    }

    // Criar registro financeiro inicial manual
    try {
      await supabase
        .from('payment_transactions')
        .insert({
          client_id,
          amount: preco_mensal,
          currency: 'BRL',
          status: isFreePlan ? 'approved' : 'pending',
          payment_method: 'manual',
          description: 'Assinatura inicial',
          processed_at: isFreePlan ? new Date().toISOString() : null,
        })
    } catch (_) {}

    return new Response(JSON.stringify({ ok: true, client_id }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
