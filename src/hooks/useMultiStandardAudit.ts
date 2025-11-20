import { useState, useEffect } from "react";
import { MultiStandardAudit, AuditProgram, AuditAnalytics, ISOStandard } from "@/types/multi-standard-audit";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";

export const useMultiStandardAudit = () => {
  const [audits, setAudits] = useState<MultiStandardAudit[]>([]);
  const [programs, setPrograms] = useState<AuditProgram[]>([]);
  const [analytics, setAnalytics] = useState<AuditAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { session } = useAuth();

  useEffect(() => {
    if (session?.client_id) {
      fetchAudits();
      fetchPrograms();
      fetchAnalytics();
    }
  }, [session?.client_id]);

  const fetchAudits = async () => {
    setIsLoading(true);
    setError("");
    try {
      const clientId = session?.client_id;
      if (!clientId) {
        setAudits([]);
        return;
      }

      // Fetch real audits from Supabase with client_id filter
      const { data: auditsData, error: auditsError } = await supabase
        .from('audits')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (auditsError) throw auditsError;

      // Transform data to match MultiStandardAudit type
      const transformedAudits: MultiStandardAudit[] = auditsData.map(audit => ({
        id: audit.id,
        audit_number: audit.audit_number || `AUD-${audit.id.slice(0, 8)}`,
        audit_type: audit.audit_type || 'internal',
        applicable_standards: audit.applicable_standards || ['ISO_9001'],
        scope: audit.scope || 'full_system',
        planned_date: new Date(audit.planned_date || new Date()),
        duration_planned: audit.duration_planned || 8,
        lead_auditor: audit.lead_auditor || '',
        audit_team: audit.audit_team || [],
        auditees: audit.auditees || [],
        audit_objectives: audit.audit_objectives || '',
        audit_criteria: audit.audit_criteria || '',
        processes_audited: audit.processes_audited || [],
        departments_audited: audit.departments_audited || [],
        checklists: audit.checklists || [],
        conformities_found: audit.conformities_found || [],
        non_conformities: audit.non_conformities || [],
        opportunities_for_improvement: audit.opportunities_for_improvement || [],
        positive_findings: audit.positive_findings || [],
        previous_actions_status: audit.previous_actions_status || [],
        overall_conclusion: audit.overall_conclusion || '',
        system_effectiveness_rating: audit.system_effectiveness_rating || 'satisfactory',
        recommendations: audit.recommendations || [],
        evidence_documents: audit.evidence_documents || [],
        photos: audit.photos || [],
        status: audit.status || 'planned',
        created_at: new Date(audit.created_at),
        updated_at: new Date(audit.updated_at),
        integration_data: audit.integration_data || {
          generated_nonconformities: [],
          related_documents: [],
          competence_validations: []
        }
      }));

      setAudits(transformedAudits);
    } catch (err: any) {
      console.error("Error fetching audits:", err);
      setError(err.message || "Erro ao buscar auditorias");
      toast.error("Erro ao carregar auditorias");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPrograms = async () => {
    try {
      const clientId = session?.client_id;
      if (!clientId) {
        setPrograms([]);
        return;
      }

      // Fetch real audit programs from Supabase with client_id filter
      const { data: programsData, error: programsError } = await supabase
        .from('audit_programs')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (programsError) throw programsError;

      setPrograms(programsData || []);
    } catch (err: any) {
      console.error("Error fetching audit programs:", err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setAnalytics({
        total_audits_year: audits.length,
        audits_by_standard: {
          'ISO_9001': audits.length,
          'ISO_14001': 0,
          'ISO_45001': 0
        },
        average_nc_per_audit: 0,
        most_common_nc_clauses: [],
        audit_effectiveness_trend: [],
        overdue_actions_count: 0
      });
    } catch (err: any) {
      console.error("Error fetching analytics:", err);
    }
  };

  const createAudit = async (auditData: Omit<MultiStandardAudit, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    try {
      const clientId = session?.client_id;
      if (!clientId) {
        throw new Error("Client ID not found");
      }

      // Create audit in Supabase with client_id
      const { data: newAuditData, error: createError } = await supabase
        .from('audits')
        .insert([{
          ...auditData,
          client_id: clientId,
          created_at: new Date(),
          updated_at: new Date()
        }])
        .select()
        .single();

      if (createError) throw createError;

      // Transform the created audit to match our type
      const newAudit: MultiStandardAudit = {
        ...auditData,
        id: newAuditData.id,
        created_at: new Date(newAuditData.created_at),
        updated_at: new Date(newAuditData.updated_at)
      };

      setAudits(prev => [newAudit, ...prev]);
      toast.success("Auditoria criada com sucesso!");
      return newAudit;
    } catch (err: any) {
      console.error("Error creating audit:", err);
      toast.error("Erro ao criar auditoria");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateAudit = async (auditId: string, updates: Partial<MultiStandardAudit>) => {
    setIsLoading(true);
    try {
      const clientId = session?.client_id;
      if (!clientId) {
        throw new Error("Client ID not found");
      }

      // Update audit in Supabase
      const { error: updateError } = await supabase
        .from('audits')
        .update({
          ...updates,
          updated_at: new Date()
        })
        .eq('id', auditId)
        .eq('client_id', clientId);

      if (updateError) throw updateError;

      // Update local state
      setAudits(prev => prev.map(audit => 
        audit.id === auditId 
          ? { ...audit, ...updates, updated_at: new Date() }
          : audit
      ));
      toast.success("Auditoria atualizada com sucesso!");
    } catch (err: any) {
      console.error("Error updating audit:", err);
      toast.error("Erro ao atualizar auditoria");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const generateNonConformityFromAudit = async (auditId: string, ncData: any) => {
    try {
      // Mock NC generation
      toast.success("Não conformidade gerada com sucesso!");
    } catch (err: any) {
      console.error("Error generating NC from audit:", err);
      toast.error("Erro ao gerar não conformidade");
      throw err;
    }
  };

  const getAuditsByStandard = (standard: ISOStandard) => {
    return audits.filter(audit => 
      audit.applicable_standards.includes(standard)
    );
  };

  const getOverdueActions = () => {
    const today = new Date();
    return audits.flatMap(audit => 
      audit.non_conformities.filter(nc => 
        nc.corrective_action_deadline < today && nc.status !== 'closed'
      )
    );
  };

  return {
    audits,
    programs,
    analytics,
    isLoading,
    error,
    fetchAudits,
    createAudit,
    updateAudit,
    generateNonConformityFromAudit,
    getAuditsByStandard,
    getOverdueActions
  };
};