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
    const user_id = (body.user_id ?? '').toString()
    const transfer_to_user_id = (body.transfer_to_user_id ?? '').toString()
    const transfer_map = (body.transfer_map ?? {}) as Record<string, string>
    const force = Boolean(body.force ?? false)

    if (!user_id) {
      return new Response(JSON.stringify({ error: 'missing user_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: userRow } = await supabase
      .from('users_auth')
      .select('*')
      .eq('id', user_id)
      .maybeSingle()

    await supabase
      .from('deletion_logs')
      .insert({
        table_name: 'users_auth',
        record_id: user_id,
        record_data: userRow || {},
        reason: 'admin-delete-user-init',
        deleted_by: 'admin'
      })

    // Check dependencies
    const deps = { created_by: 0, identification: 0, immediate: 0, cause: 0, corrective: 0, effectiveness: 0, followers: 0 }
    const { data: byCreator } = await supabase
      .from('non_conformities')
      .select('id')
      .eq('created_by', user_id)
    deps.created_by = (byCreator || []).length
    const { data: byIdent } = await supabase
      .from('non_conformities')
      .select('id')
      .eq('identification_responsible', user_id)
    deps.identification = (byIdent || []).length
    const { data: byImmediate } = await supabase
      .from('non_conformities')
      .select('id')
      .eq('immediate_action_responsible', user_id)
    deps.immediate = (byImmediate || []).length
    const { data: byCause } = await supabase
      .from('non_conformities')
      .select('id')
      .eq('cause_analysis_responsible', user_id)
    deps.cause = (byCause || []).length
    const { data: byCorrective } = await supabase
      .from('non_conformities')
      .select('id')
      .eq('corrective_action_responsible', user_id)
    deps.corrective = (byCorrective || []).length
    const { data: byEffectiveness } = await supabase
      .from('non_conformities')
      .select('id')
      .eq('effectiveness_evaluation_responsible', user_id)
    deps.effectiveness = (byEffectiveness || []).length
    const { data: byFollowers } = await supabase
      .from('non_conformities')
      .select('id, followers')
      .contains('followers', [user_id])
    deps.followers = (byFollowers || []).length

    const totalDeps = Object.values(deps).reduce((a,b)=>a+b,0)
    if (totalDeps > 0 && !transfer_to_user_id) {
      return new Response(JSON.stringify({ error: 'dependencies_found', details: deps }), { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Transfer dependencies when requested
    if (totalDeps > 0 && (transfer_to_user_id || Object.keys(transfer_map).length > 0)) {
      const tgt = (key: string) => (transfer_map[key] || transfer_to_user_id)
      // Simple bulk updates per column usando mapeamento por categoria
      const createdTarget = tgt('created_by')
      if (createdTarget) await supabase.from('non_conformities').update({ created_by: createdTarget }).eq('created_by', user_id)
      const identTarget = tgt('identification')
      if (identTarget) await supabase.from('non_conformities').update({ identification_responsible: identTarget }).eq('identification_responsible', user_id)
      const immediateTarget = tgt('immediate')
      if (immediateTarget) await supabase.from('non_conformities').update({ immediate_action_responsible: immediateTarget }).eq('immediate_action_responsible', user_id)
      const causeTarget = tgt('cause')
      if (causeTarget) await supabase.from('non_conformities').update({ cause_analysis_responsible: causeTarget }).eq('cause_analysis_responsible', user_id)
      const correctiveTarget = tgt('corrective')
      if (correctiveTarget) await supabase.from('non_conformities').update({ corrective_action_responsible: correctiveTarget }).eq('corrective_action_responsible', user_id)
      const effectivenessTarget = tgt('effectiveness')
      if (effectivenessTarget) await supabase.from('non_conformities').update({ effectiveness_evaluation_responsible: effectivenessTarget }).eq('effectiveness_evaluation_responsible', user_id)
      // Followers adjustments individually
      for (const row of (byFollowers || [])) {
        const current = Array.isArray((row as any).followers) ? (row as any).followers : []
        const nextArr = Array.from(new Set([ ...current.filter((x: string) => x !== user_id), transfer_to_user_id ]))
        await supabase.from('non_conformities').update({ followers: nextArr }).eq('id', (row as any).id)
      }

      await supabase.from('deletion_logs').insert({
        table_name: 'users_auth',
        record_id: user_id,
        record_data: { transfer_to_user_id, deps },
        reason: 'admin-delete-user-transfer',
        deleted_by: 'admin'
      })

      // Notify recipients (unique targets)
      const recipients = new Set<string>()
      const addIf = (val?: string) => { if (val) recipients.add(val) }
      addIf(createdTarget); addIf(identTarget); addIf(immediateTarget); addIf(causeTarget); addIf(correctiveTarget); addIf(effectivenessTarget)
      const followersTarget = tgt('followers')
      if (followersTarget) recipients.add(followersTarget)

      for (const rid of recipients) {
        await fetch(`${supabaseUrl}/functions/v1/send-notification-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
          body: JSON.stringify({
            subject: 'Transferência de Responsabilidades',
            body: `Você recebeu responsabilidades do usuário removido. Resumo: ${JSON.stringify(deps)}`,
            userId: rid,
            nonConformityId: 'n/a',
            nonConformityCode: 'n/a',
            isResponsible: true,
            notificationType: 'user_transfer'
          })
        }).catch(()=>{})
      }
    }

    // Tenta remover do Auth (não bloqueante)
    try {
      await supabase.auth.admin.deleteUser(user_id)
    } catch (_) {}

    if (force) {
      // Hard delete
      const { error: delErr2 } = await supabase
        .from('users_auth')
        .delete()
        .eq('id', user_id)
      if (delErr2) {
        return new Response(JSON.stringify({ error: delErr2.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    } else {
      // Soft delete
      const { error: updErr } = await supabase
        .from('users_auth')
        .update({ active: false, account_status: 'deleted', updated_at: new Date().toISOString() })
        .eq('id', user_id)
      if (updErr) {
        return new Response(JSON.stringify({ error: updErr.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }
    return new Response(JSON.stringify({ ok: true, hard_deleted: force, transfer_to_user_id: transfer_to_user_id || null, transfer_map, deps }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
