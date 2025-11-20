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
    const resendKey = Deno.env.get("RESEND_API_KEY") || ""
    const appBase = Deno.env.get("APP_BASE_URL") || "https://app.isodoc.com.br"
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    let client_id = (body.client_id ?? '').toString()
    const client_slug = (body.client_slug ?? '').toString()
    const temp_password = (body.temp_password ?? '').toString()

    if (!client_id && client_slug) {
      const { data: clientRow } = await supabase
        .from('clients')
        .select('id')
        .eq('url_personalizada', client_slug)
        .maybeSingle()
      client_id = (clientRow as any)?.id || ''
    }

    if (!client_id) {
      return new Response(JSON.stringify({ error: 'missing client_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: client } = await supabase
      .from('clients')
      .select('id, name, nome_fantasia, url_personalizada')
      .eq('id', client_id)
      .maybeSingle()

    const { data: user } = await supabase
      .from('users_auth')
      .select('id, email')
      .eq('client_id', client_id)
      .eq('role', 'master')
      .maybeSingle()

    if (!client || !user?.email) {
      return new Response(JSON.stringify({ error: 'master_or_client_not_found' }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Marcar conta para troca de senha no primeiro acesso
    await supabase
      .from('users_auth')
      .update({ account_status: 'pending_activation' })
      .eq('id', user.id)

    if (resendKey) {
      const tenantParam = client.url_personalizada || ''
      const loginUrl = new URL(`/auth?tenant=${tenantParam}`, appBase).toString()
      const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
        <h2>Bem-vindo ao ISODOC</h2>
        <p>Conta da empresa <strong>${client.nome_fantasia || client.name}</strong>.</p>
        <p>URL personalizada: <a href="https://app.isodoc.com.br/${tenantParam}" target="_blank">https://app.isodoc.com.br/${tenantParam}</a></p>
        <p><strong>Usuário:</strong> ${user.email}</p>
        ${temp_password ? `<p><strong>Senha temporária:</strong> ${temp_password}</p>` : ''}
        <p><a href="${loginUrl}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none" target="_blank">Entrar</a></p>
        <p style="margin-top:8px;color:#444">Por segurança, será necessário trocar a senha no primeiro acesso.</p>
      </div>`
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({
          from: 'no-reply@app.isodoc.com.br',
          to: user.email,
          subject: 'ISODOC - Reenvio de credenciais do master',
          html,
        })
      })
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
