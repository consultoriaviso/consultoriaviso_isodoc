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

    const body = await req.json().catch(() => ({}))
    const clientId: string | undefined = body.client_id
    if (!clientId) return new Response(JSON.stringify({ error: 'client_id required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const bucket = 'backups'
    const { data, error } = await supabase.storage.from(bucket).list(clientId, { limit: 100, search: 'backup-' })
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const items = (data || []).map((d: any) => ({ name: d.name, size: d.metadata?.size ?? null, created_at: d.created_at ?? null, key: `${clientId}/${d.name}` }))
    return new Response(JSON.stringify({ backups: items }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
