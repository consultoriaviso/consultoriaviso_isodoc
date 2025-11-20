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

    const { data: clients, error } = await supabase
      .from('clients')
      .select('id, name, nome_fantasia, cnpj, url_personalizada, created_at, status, plano, endereco_logradouro, endereco_numero, endereco_complemento, endereco_bairro, endereco_cidade, endereco_estado, endereco_cep')
      .order('created_at', { ascending: false })
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const ids = (clients || []).map((c: any) => c.id)
    let contactsByClient: Record<string, any[]> = {}
    if (ids.length) {
      const { data: contacts } = await supabase
        .from('client_contacts')
        .select('client_id, nome, telefone, email, cargo, is_master')
        .in('client_id', ids)
      if (Array.isArray(contacts)) {
        contactsByClient = contacts.reduce((acc: any, c: any) => {
          const key = String(c.client_id)
          acc[key] = acc[key] || []
          acc[key].push(c)
          return acc
        }, {})
      }
    }

    const result = (clients || []).map((c: any) => {
      const contactos = contactsByClient[String(c.id)] || []
      const master = contactos.find((x: any) => x.is_master) || null
      const endereco_completo = [c.endereco_logradouro, c.endereco_numero, c.endereco_complemento, c.endereco_bairro, c.endereco_cidade, c.endereco_estado, c.endereco_cep].filter(Boolean).join(', ')
      return {
        id: c.id,
        name: c.name,
        nome_fantasia: c.nome_fantasia,
        email: master?.email || '',
        plan: c.plano || '',
        status: c.status || 'active',
        usersCount: 0,
        createdAt: c.created_at,
        url_personalizada: c.url_personalizada || '',
        cnpj: c.cnpj || '',
        endereco_completo,
        endereco_logradouro: c.endereco_logradouro,
        endereco_numero: c.endereco_numero,
        endereco_complemento: c.endereco_complemento,
        endereco_bairro: c.endereco_bairro,
        endereco_cidade: c.endereco_cidade,
        endereco_estado: c.endereco_estado,
        endereco_cep: c.endereco_cep,
        contacts: contactos
      }
    })

    return new Response(JSON.stringify({ clients: result }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
