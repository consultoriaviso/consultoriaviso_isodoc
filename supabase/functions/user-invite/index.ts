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
    const resendKey = Deno.env.get("RESEND_API_KEY") as string
    const baseUrl = Deno.env.get("APP_BASE_URL") || "https://app.isodoc.com.br"
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const email: string = body.email
    const username: string = body.username || "Usuário"
    const message: string = body.message || ""
    if (!email) return new Response(JSON.stringify({ error: "Missing email" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }})

    const token = crypto.randomUUID().replace(/-/g, "")
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    const { error: updErr } = await supabase
      .from('users_auth')
      .update({ invite_token: token, invite_expires_at: expires, account_status: 'pending_activation' })
      .eq('email', email)
    if (updErr) return new Response(JSON.stringify({ error: updErr.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})

    const verifyUrl = `${baseUrl}/verify-invite?token=${token}`
    const html = `<div style="font-family:sans-serif">
      <h2>Bem-vindo ao ISODOC</h2>
      <p>Olá ${username},</p>
      ${message ? `<p>${message}</p>` : ''}
      <p>Para ativar sua conta, confirme seu e-mail clicando no botão abaixo:</p>
      <p><a href="${verifyUrl}" style="display:inline-block;background:#3b82f6;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Confirmar E-mail</a></p>
      <p>Se o botão não funcionar, copie e cole este link no navegador:</p>
      <p>${verifyUrl}</p>
      <p>Este link expira em 7 dias.</p>
    </div>`

    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'no-reply@app.isodoc.com.br', to: email, subject: 'Confirme seu e-mail no ISODOC', html })
    })
    const mailJson = await resp.json()

    try {
      await supabase
        .from('users_auth')
        .update({ invite_sent_at: new Date().toISOString(), invite_status: resp.ok ? 'sent' : 'failed', invite_message: message })
        .eq('email', email)
    } catch (_) {}

    return new Response(JSON.stringify({ success: true, email: email, verifyUrl, mail: mailJson }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  }
})
