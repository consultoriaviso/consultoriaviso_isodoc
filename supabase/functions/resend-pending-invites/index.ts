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
    const appBase = Deno.env.get("APP_BASE_URL") || "https://app.isodoc.com.br"
    const resendKey = Deno.env.get("RESEND_API_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const now = new Date()
    const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
    const limit = 200

    const { data: users, error } = await supabase
      .from("users_auth")
      .select("id, email, username, invite_sent_at, email_verified_at, account_status")
      .is("email_verified_at", null)
      .lt("invite_sent_at", cutoff)
      .neq("account_status", "active")
      .limit(limit)

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } })
    }

    const resent: Array<{ id: string; email: string; ok: boolean }> = []
    for (const u of users || []) {
      const token = crypto.randomUUID()
      const expires = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString()
      await supabase
        .from("users_auth")
        .update({ invite_token: token, invite_expires_at: expires })
        .eq("id", u.id)

      const verifyUrl = `${appBase.replace(/\/$/, "")}/verify-invite?token=${token}`
      const subject = "Reenvio: confirme seu acesso ao ISODOC"
      const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
        <p>Olá ${u.username || "usuário"},</p>
        <p>Detectamos que seu acesso ainda não foi confirmado. Clique no botão abaixo para verificar seu e-mail e ativar sua conta:</p>
        <p><a href="${verifyUrl}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none" target="_blank">Confirmar E-mail</a></p>
        <p>Se o botão não funcionar, copie e cole este link no navegador: <br/>${verifyUrl}</p>
        <p>Este link expira em 48 horas.</p>
        <p>Equipe ISODOC</p>
      </div>`

      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({ from: "no-reply@app.isodoc.com.br", to: u.email, subject, html }),
      })

      const ok = resp.ok
      await supabase
        .from("users_auth")
        .update({ invite_sent_at: new Date().toISOString(), invite_status: ok ? "resent" : "failed" })
        .eq("id", u.id)
      resent.push({ id: u.id, email: u.email, ok })
    }

    return new Response(JSON.stringify({ count: resent.length, detail: resent }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } })
  }
})
