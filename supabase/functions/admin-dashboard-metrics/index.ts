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
    const supabase = createClient(supabaseUrl, serviceKey)

    const safeCount = async (table: string, filter?: { col: string, val: any }) => {
      try {
        const q = supabase.from(table).select('*', { count: 'exact', head: true })
        const { count } = filter ? await q.eq(filter.col, filter.val) : await q
        return count || 0
      } catch (_) { return 0 }
    }

    const clients = await safeCount('clients')
    const activeSubs = await safeCount('subscriptions', { col: 'status', val: 'active' })
    const payments = await safeCount('payment_transactions')
    const trials = await safeCount('trial_periods')

    return new Response(JSON.stringify({
      clients,
      active_subscriptions: activeSubs,
      payments,
      trials,
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } })
  }
})
