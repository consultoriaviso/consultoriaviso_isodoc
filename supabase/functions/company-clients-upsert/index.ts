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

    const body = await req.json()
    const id = body.id as string | undefined
    const name = body.name as string
    const email = body.email as string | undefined
    const document = body.document as string | undefined
    const phone = body.phone as string | undefined
    const contact_name = body.contact_name as string | undefined
    const contact_email = body.contact_email as string | undefined
    const contact_phone = body.contact_phone as string | undefined
    const address_street = body.address_street as string | undefined
    const address_number = body.address_number as string | undefined
    const address_complement = body.address_complement as string | undefined
    const address_district = body.address_district as string | undefined
    const address_city = body.address_city as string | undefined
    const address_state = body.address_state as string | undefined
    const address_zip = body.address_zip as string | undefined
    if (!name) return new Response(JSON.stringify({ error: 'Missing name' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    const contacts = Array.isArray(body.contacts) ? body.contacts : undefined

    // Prefer company_clients table
    try {
      // Prefer company_clients if table exists; otherwise use clients + client_contacts
      let created: any = null
      let usedFallback = false
      try {
        const payload: any = { name, email, document, phone, contact_name, contact_email, contact_phone, address_street, address_number, address_complement, address_district, address_city, address_state, address_zip }
        if (id) payload.id = id
        const { data, error } = await supabase
          .from('company_clients')
          .upsert(payload, { onConflict: 'id' })
          .select('*')
          .single()
        if (error) throw error
        created = data
        // replace contacts if provided
        if (contacts && created?.id) {
          await supabase.from('client_contacts').delete().eq('client_id', created.id)
          if (contacts.length > 0) {
            const payloadContacts = contacts.map((c: any) => ({
              client_id: created.id,
              nome: c.name,
              email: c.email || null,
              telefone: c.phone || null,
              role: c.role || null,
            }))
            await supabase.from('client_contacts').insert(payloadContacts)
          }
        }
      } catch (_) {
        usedFallback = true
        if (id) {
          const { data: upd, error: updErr } = await supabase
            .from('clients')
            .update({ name, nome_fantasia: name, cnpj: document || null })
            .eq('id', id)
            .select('*')
          if (updErr) throw updErr
          const cid = id
          if (contacts && contacts.length > 0) {
            await supabase.from('client_contacts').delete().eq('client_id', cid)
            const payloadContacts = contacts.map((c: any) => ({
              client_id: cid,
              nome: c.name,
              email: c.email || null,
              telefone: c.phone || null,
              role: c.role || null,
            }))
            await supabase.from('client_contacts').insert(payloadContacts)
          } else if (email || phone || contact_name || contact_email || contact_phone) {
            await supabase
              .from('client_contacts')
              .insert({ client_id: cid, nome: contact_name || name, email: contact_email || email || null, telefone: contact_phone || phone || null })
          }
          created = (upd && upd[0]) || { id: cid, name, cnpj: document || null }
        } else {
          const { data: cdata, error: cerr } = await supabase
            .from('clients')
            .insert({ name, nome_fantasia: name, cnpj: document || null })
            .select('*')
            .single()
          if (cerr) throw cerr
          const cid = cdata.id
          if (contacts && contacts.length > 0) {
            await supabase.from('client_contacts').delete().eq('client_id', cid)
            const payloadContacts = contacts.map((c: any) => ({
              client_id: cid,
              nome: c.name,
              email: c.email || null,
              telefone: c.phone || null,
              role: c.role || null,
            }))
            await supabase.from('client_contacts').insert(payloadContacts)
          } else if (email || phone || contact_name || contact_email || contact_phone) {
            await supabase
              .from('client_contacts')
              .insert({ client_id: cid, nome: contact_name || name, email: contact_email || email || null, telefone: contact_phone || phone || null })
          }
          created = cdata
        }
      }
      return new Response(JSON.stringify({ client: created, fallback: usedFallback }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    } catch (e) {
      return new Response(JSON.stringify({ client: null, error: String(e) }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
