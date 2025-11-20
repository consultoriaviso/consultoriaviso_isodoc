import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

const toHex = (ab: ArrayBuffer) => Array.from(new Uint8Array(ab)).map(b=>b.toString(16).padStart(2,'0')).join('')

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders })
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const email = (body.email ?? '').toString().trim().toLowerCase()
    const password = (body.password ?? '').toString().trim()
    const tenant = (body.tenant ?? '').toString().trim()
    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'missing email or password' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const encoder = new TextEncoder()
    const candidate = toHex(await crypto.subtle.digest('SHA-256', encoder.encode(password)))

    let clientIdFilter: string | null = null
    if (tenant) {
      const { data: clientRow } = await supabase
        .from('clients')
        .select('id')
        .eq('url_personalizada', tenant)
        .maybeSingle()
      clientIdFilter = (clientRow as any)?.id || null
    }

    // buscar usuário por email (case-insensitive) e opcionalmente por tenant
    const base = supabase
      .from('users_auth')
      .select('id, username, email, role, active, account_status, email_verified_at, password_hash, client_id, created_at, updated_at')
    let rows: any[] | null = null
    let error: any = null
    try {
      const first = clientIdFilter
        ? await base.eq('client_id', clientIdFilter).eq('email', email)
        : await base.eq('email', email)
      rows = (first.data as any[]) || []
      error = first.error
      if ((!rows || rows.length === 0)) {
        const alt2 = await base.eq('email', email)
        rows = (alt2.data as any[]) || []
        error = error || alt2.error
      }
    } catch (qErr) {
      error = qErr
      rows = []
    }

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const ordered = (rows || []).sort((a: any, b: any) => {
      const ta = new Date(a.updated_at || a.created_at || 0).getTime()
      const tb = new Date(b.updated_at || b.created_at || 0).getTime()
      return tb - ta
    })

    let user: any = null
    for (const row of ordered) {
      if (row.password_hash && row.password_hash === candidate) { user = row; break }
    }

    try {
      await supabase.rpc('log_login_attempt', {
        email_param: email,
        successful_param: !!user,
        ip_address_param: '0.0.0.0',
        user_agent_param: 'edge-auth-verify'
      })
    } catch (_) {}

    if (!user) {
      // fallback estrito: tentar buscar sem filtros e comparar hash
      try {
        const alt = await supabase
          .from('users_auth')
          .select('id, username, email, role, active, account_status, email_verified_at, password_hash, client_id, created_at, updated_at')
          .eq('email', email)
        const list = (alt.data as any[]) || []
        for (const r of list) {
          if (r.password_hash && r.password_hash === candidate) { user = r; break }
        }
      } catch (_) {}
    }
    if (!user) {
      return new Response(JSON.stringify({ ok: false, message: 'invalid credentials' }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // se o usuário não possui associação de cliente, e há tenant resolvido, associar automaticamente
    if (!user.client_id && clientIdFilter) {
      await supabase.from('users_auth').update({ client_id: clientIdFilter }).eq('id', user.id).catch(()=>{})
      user.client_id = clientIdFilter
    }

    const sanitized = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      client_id: user.client_id,
    }

    return new Response(JSON.stringify({ ok: true, user: sanitized }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, message: 'invalid credentials', error: String(e) }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
