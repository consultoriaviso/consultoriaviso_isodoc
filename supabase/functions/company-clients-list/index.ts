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

    // Always prefer company_clients; if missing, return empty list gracefully
    const { data, error } = await supabase
      .from('company_clients')
      .select('id, name, email, document, phone, contact_name, contact_email, contact_phone, address_street, address_number, address_complement, address_district, address_city, address_state, address_zip')
      .order('name')
    if (error) {
      return new Response(JSON.stringify({ clients: [], fallback: true, detail: error.message }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }
    const rows = data || []
    const ids = rows.map((r: any) => r.id).filter(Boolean)
    let contactsByClient: Record<string, Array<any>> = {}
    if (ids.length > 0) {
      const { data: contacts } = await supabase
        .from('client_contacts')
        .select('client_id, nome, email, telefone, role')
        .in('client_id', ids)
      if (Array.isArray(contacts)) {
        contactsByClient = contacts.reduce((acc: any, c: any) => {
          const key = String(c.client_id)
          acc[key] = acc[key] || []
          acc[key].push({ name: c.nome, email: c.email, phone: c.telefone, role: c.role })
          return acc
        }, {})
      }
    }

    const result = rows.map((r: any) => ({
      ...r,
      contacts: contactsByClient[String(r.id)] || []
    }))

    return new Response(JSON.stringify({ clients: result, fallback: false }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  } catch (e) {
    // Return empty list with 200 to avoid client error toast; include error message for diagnostics
    return new Response(JSON.stringify({ clients: [], fallback: true, detail: String(e) }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  }
})
