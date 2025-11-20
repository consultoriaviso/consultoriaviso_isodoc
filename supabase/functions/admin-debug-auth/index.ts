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
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const email = (body.email ?? '').toString().trim().toLowerCase()
    const password = (body.password ?? '').toString().trim()
    const tenant = (body.tenant ?? '').toString().trim()

    const encoder = new TextEncoder()
    const candidate = toHex(await crypto.subtle.digest('SHA-256', encoder.encode(password)))

    let clientId: string | null = null
    if (tenant) {
      const { data: c } = await supabase.from('clients').select('id').eq('url_personalizada', tenant).maybeSingle()
      clientId = (c as any)?.id || null
    }

    let query = supabase
      .from('users_auth')
      .select('id, email, role, client_id, password_hash, active, account_status, updated_at, created_at')
      .eq('email', email)
    const { data: rows } = clientId ? await query.eq('client_id', clientId) : await query

    const matches = (rows || []).map((r: any) => ({
      id: r.id,
      email: r.email,
      role: r.role,
      client_id: r.client_id,
      password_hash_equals: r.password_hash === candidate,
      stored_hash: r.password_hash,
      candidate_hash: candidate,
      active: r.active,
      account_status: r.account_status,
      updated_at: r.updated_at,
      created_at: r.created_at,
    }))

    return new Response(JSON.stringify({ ok: true, tenant, email, clientId, matches }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
