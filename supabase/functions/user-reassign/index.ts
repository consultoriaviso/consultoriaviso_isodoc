import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders })
  }
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string
    const supabase = createClient(supabaseUrl, serviceKey)

    const body = await req.json()
    const fromUserId = body.from_user_id as string
    const toUserId = body.to_user_id as string
    const modules: string[] = Array.isArray(body.modules) ? body.modules : ["non_conformities"]

    if (!fromUserId || !toUserId) {
      return new Response(JSON.stringify({ error: "Missing from_user_id or to_user_id" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }})
    }

    const result: Record<string, any> = {}
    // Fetch usernames for possible TEXT-based replacements
    const { data: fromUser } = await supabase
      .from('users_auth')
      .select('id, username, email')
      .eq('id', fromUserId)
      .single()
    const fromUsername = (fromUser?.username as string) || null
    const { data: toUser } = await supabase
      .from('users_auth')
      .select('id, username, email')
      .eq('id', toUserId)
      .single()
    const toUsername = (toUser?.username as string) || null

    if (modules.includes("non_conformities")) {
      const log: Record<string, string[]> = {}

      const collectIds = async (table: string, column: string) => {
        const { data } = await supabase
          .from(table as any)
          .select('id')
          .eq(column, fromUserId)
        const ids = (data || []).map((r: any) => r.id)
        log[`${table}.${column}`] = ids
        return ids
      }

      await collectIds('non_conformities', 'immediate_action_responsible')
      const { error: u1 } = await supabase
        .from('non_conformities')
        .update({ immediate_action_responsible: toUserId })
        .eq('immediate_action_responsible', fromUserId)
      result.immediate_action = !u1 ? 'ok' : u1?.message

      await collectIds('non_conformities', 'cause_analysis_responsible')
      const { error: u2 } = await supabase
        .from('non_conformities')
        .update({ cause_analysis_responsible: toUserId })
        .eq('cause_analysis_responsible', fromUserId)
      result.cause_analysis = !u2 ? 'ok' : u2?.message

      await collectIds('non_conformities', 'corrective_action_responsible')
      const { error: u3 } = await supabase
        .from('non_conformities')
        .update({ corrective_action_responsible: toUserId })
        .eq('corrective_action_responsible', fromUserId)
      result.corrective_action = !u3 ? 'ok' : u3?.message

      await collectIds('non_conformities', 'effectiveness_evaluation_responsible')
      const { error: u4 } = await supabase
        .from('non_conformities')
        .update({ effectiveness_evaluation_responsible: toUserId })
        .eq('effectiveness_evaluation_responsible', fromUserId)
      result.effectiveness = !u4 ? 'ok' : u4?.message

      await collectIds('non_conformity_immediate_actions', 'responsible_id')
      const { error: a1 } = await supabase
        .from('non_conformity_immediate_actions')
        .update({ responsible_id: toUserId })
        .eq('responsible_id', fromUserId)
      result.immediate_actions_table = !a1 ? 'ok' : a1?.message

      await collectIds('non_conformity_corrective_actions', 'responsible_id')
      const { error: a2 } = await supabase
        .from('non_conformity_corrective_actions')
        .update({ responsible_id: toUserId })
        .eq('responsible_id', fromUserId)
      result.corrective_actions_table = !a2 ? 'ok' : a2?.message

      await collectIds('non_conformity_effectiveness', 'responsible_id')
      const { error: a3 } = await supabase
        .from('non_conformity_effectiveness')
        .update({ responsible_id: toUserId })
        .eq('responsible_id', fromUserId)
      result.effectiveness_table = !a3 ? 'ok' : a3?.message

      result.non_conformities_log = log
    }

    if (modules.includes("documents")) {
      // Replace reviewers/appprovers arrays containing fromUserId
      const { data: docsWithReviewer } = await supabase
        .from('documents')
        .select('id, reviewers')
        .contains('reviewers', [fromUserId])
      if (Array.isArray(docsWithReviewer)) {
        for (const doc of docsWithReviewer) {
          const reviewers = Array.isArray(doc.reviewers) ? doc.reviewers.map((x: string) => x === fromUserId ? toUserId : x) : doc.reviewers
          await supabase.from('documents').update({ reviewers }).eq('id', doc.id)
        }
      }
      result.documents_reviewers = (docsWithReviewer || []).map((d: any) => d.id)
      const { data: docsWithApprover } = await supabase
        .from('documents')
        .select('id, approvers')
        .contains('approvers', [fromUserId])
      if (Array.isArray(docsWithApprover)) {
        for (const doc of docsWithApprover) {
          const approvers = Array.isArray(doc.approvers) ? doc.approvers.map((x: string) => x === fromUserId ? toUserId : x) : doc.approvers
          await supabase.from('documents').update({ approvers }).eq('id', doc.id)
        }
      }
      result.documents = 'ok'
      result.documents_approvers = (docsWithApprover || []).map((d: any) => d.id)
    }

    if (modules.includes("suppliers")) {
      const { data: seRows } = await supabase
        .from('supplier_evaluations')
        .select('id')
        .eq('responsible_id', fromUserId)
      const { error: se } = await supabase
        .from('supplier_evaluations')
        .update({ responsible_id: toUserId })
        .eq('responsible_id', fromUserId)
      result.supplier_evaluations = !se ? 'ok' : se.message
      result.supplier_evaluations_ids = (seRows || []).map((r: any) => r.id)
    }

    if (modules.includes("management_reviews")) {
      // Best-effort updates if these columns exist
      const tryUpdate = async (table: string, column: string) => {
        const { error } = await supabase
          .from(table as any)
          .update({ [column]: toUserId } as any)
          .eq(column, fromUserId)
        result[`${table}.${column}`] = !error ? 'ok' : error.message
      }
      await tryUpdate('review_actions', 'responsible_id')
      await tryUpdate('review_signatures', 'user_id')
    }

    if (modules.includes("indicators")) {
      const { data: indRows } = await supabase
        .from('indicators')
        .select('id')
        .eq('responsible_id', fromUserId)
      const { error: ind } = await supabase
        .from('indicators')
        .update({ responsible_id: toUserId })
        .eq('responsible_id', fromUserId)
      result.indicators = !ind ? 'ok' : ind.message
      result.indicator_ids = (indRows || []).map((r: any) => r.id)
    }

    if (modules.includes("processes")) {
      const { data: pOwnerRows } = await supabase
        .from('operational_processes')
        .select('id')
        .eq('owner_id', fromUserId)
      const { error: pOwner } = await supabase
        .from('operational_processes')
        .update({ owner_id: toUserId })
        .eq('owner_id', fromUserId)
      result.operational_processes_owner = !pOwner ? 'ok' : pOwner.message
      result.operational_processes_owner_ids = (pOwnerRows || []).map((r: any) => r.id)

      if (fromUsername && toUsername) {
        const { data: pRespRows } = await supabase
          .from('operational_processes')
          .select('id')
          .eq('responsible', fromUsername)
        const { error: pResp } = await supabase
          .from('operational_processes')
          .update({ responsible: toUsername })
          .eq('responsible', fromUsername)
        result.operational_processes_responsible = !pResp ? 'ok' : pResp.message
        result.operational_processes_responsible_ids = (pRespRows || []).map((r: any) => r.id)
      }

      const { data: execRows } = await supabase
        .from('process_executions')
        .select('id')
        .eq('executed_by_id', fromUserId)
      const { error: exec } = await supabase
        .from('process_executions')
        .update({ executed_by_id: toUserId })
        .eq('executed_by_id', fromUserId)
      result.process_executions = !exec ? 'ok' : exec.message
      result.process_execution_ids = (execRows || []).map((r: any) => r.id)

      if (fromUsername && toUsername) {
        const { data: execNameRows } = await supabase
          .from('process_executions')
          .select('id')
          .eq('executed_by', fromUsername)
        const { error: execName } = await supabase
          .from('process_executions')
          .update({ executed_by: toUsername })
          .eq('executed_by', fromUsername)
        result.process_executions_name = !execName ? 'ok' : execName.message
        result.process_execution_name_ids = (execNameRows || []).map((r: any) => r.id)
      }

      const { data: impRows } = await supabase
        .from('process_improvements')
        .select('id')
        .eq('responsible_id', fromUserId)
      const { error: imp } = await supabase
        .from('process_improvements')
        .update({ responsible_id: toUserId, responsible: toUsername ?? undefined })
        .eq('responsible_id', fromUserId)
      result.process_improvements = !imp ? 'ok' : imp.message
      result.process_improvement_ids = (impRows || []).map((r: any) => r.id)
    }

    if (modules.includes("audits")) {
      await (async () => {
        const tryUpdate = async (table: string, column: string) => {
          const { error } = await supabase
            .from(table as any)
            .update({ [column]: toUserId } as any)
            .eq(column, fromUserId)
          result[`${table}.${column}`] = !error ? 'ok' : error?.message
        }
        // Best-effort common audit tables/columns
        await tryUpdate('audits', 'auditor_id')
        await tryUpdate('audits', 'responsible_id')
        await tryUpdate('audit_results', 'responsible_id')
        await tryUpdate('audit_non_conformities', 'responsible_id')
      })()
    }

    return new Response(JSON.stringify({ success: true, result }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }})
  }
})
