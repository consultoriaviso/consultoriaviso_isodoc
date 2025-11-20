import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { Client } from "https://deno.land/x/postgres@v0.17.0/mod.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
}

async function applyPolicies(client: Client, schema: string, table: string) {
  await client.queryArray(`ALTER TABLE ${schema}.${table} ENABLE ROW LEVEL SECURITY`)
  await client.queryArray(`DROP POLICY IF EXISTS ${table}_tenant_select ON ${schema}.${table}`)
  await client.queryArray(`CREATE POLICY ${table}_tenant_select ON ${schema}.${table} FOR SELECT USING (
    client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
  )`)
  await client.queryArray(`DROP POLICY IF EXISTS ${table}_tenant_write ON ${schema}.${table}`)
  await client.queryArray(`CREATE POLICY ${table}_tenant_write ON ${schema}.${table} FOR INSERT WITH CHECK (
    client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
  )`)
  await client.queryArray(`DROP POLICY IF EXISTS ${table}_tenant_update ON ${schema}.${table}`)
  await client.queryArray(`CREATE POLICY ${table}_tenant_update ON ${schema}.${table} FOR UPDATE USING (
    client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
  ) WITH CHECK (
    client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
  )`)
  await client.queryArray(`DROP POLICY IF EXISTS ${table}_tenant_delete ON ${schema}.${table}`)
  await client.queryArray(`CREATE POLICY ${table}_tenant_delete ON ${schema}.${table} FOR DELETE USING (
    client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
  )`)
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders })
  try {
    const body = await req.json().catch(() => ({}))
    const schema = (body?.schema || 'public').toString()
    const dbUrl = Deno.env.get('SUPABASE_DB_URL') || Deno.env.get('DATABASE_URL')
    if (!dbUrl) {
      return new Response(JSON.stringify({ error: 'db_url_missing' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
    const client = new Client(dbUrl)
    await client.connect()
    try {
      const { rows } = await client.queryObject<{ table_name: string }>(
        `SELECT table_name FROM information_schema.columns WHERE table_schema=$1 AND column_name='client_id' GROUP BY table_name`,
        schema,
      )
      await client.queryArray('BEGIN')
      const results: Record<string, string> = {}
      for (const r of rows) {
        const table = r.table_name
        try {
          await applyPolicies(client, schema, table)
          results[table] = 'ok'
        } catch (e) {
          results[table] = `error:${String(e)}`
        }
      }
      await client.queryArray('COMMIT')
      return new Response(JSON.stringify({ ok: true, schema, results }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    } catch (e) {
      await client.queryArray('ROLLBACK')
      return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    } finally {
      await client.end()
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
