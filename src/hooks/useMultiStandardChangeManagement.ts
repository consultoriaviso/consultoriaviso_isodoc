
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { 
  MultiStandardChangeRequest, 
  ChangeTypeTemplate, 
  SpecializedApprover,
  ChangeFilters,
  ChangeStandard,
  SpecializationType,
  EvidenceItem
} from "@/types/multi-standard-change";

// UTILS for STRICT ENUM CONVERSION
const toChangeStandardArray = (arr: string[]): ChangeStandard[] =>
  arr.map(s => (["ISO_9001", "ISO_14001", "ISO_45001"].includes(s) ? s as ChangeStandard : "ISO_9001"));

const toSpecializationType = (s: string): SpecializationType => {
  if (["environmental", "safety", "quality", "hr"].includes(s)) return s as SpecializationType;
  return "quality";
}

// Interface para usuários internos
interface InternalUser {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  role: string;
}

// Map Supabase data to strict types
const mapChangeRequestData = (item: any): MultiStandardChangeRequest => ({
  id: item.id,
  code: item.code,
  title: item.title,
  proposer_id: item.proposer_id,
  proposer_name: item.proposer_name,
  created_date: item.created_date,
  description: item.description,
  ai_summary: item.ai_summary,
  reason: item.reason,
  intended_outcome: item.intended_outcome,
  estimated_time_value: item.estimated_time_value,
  estimated_time_unit: item.estimated_time_unit,
  resources: item.resources,
  estimated_costs: item.estimated_costs,
  stakeholders_impact: item.stakeholders_impact,
  operational_impact: item.operational_impact,
  risks: item.risks || [],
  action_plan: item.action_plan,
  status: item.status,
  approval_date: item.approval_date,
  implementation_date: item.implementation_date,
  closure_actions_implemented: item.closure_actions_implemented,
  closure_difficulties: item.closure_difficulties,
  closure_details: item.closure_details,
  related_ncs: item.related_ncs || [],
  attachments: item.attachments || [],
  history: item.history || [],
  created_at: item.created_at,
  updated_at: item.updated_at,
  applicable_standards: toChangeStandardArray(item.applicable_standards || ['ISO_9001']),
  change_type: item.change_type,
  environmental_assessment: item.environmental_assessment || {},
  safety_assessment: item.safety_assessment || {},
  quality_assessment: item.quality_assessment || {},
  specialized_approvers: item.specialized_approvers || [],
  template_type: item.template_type,
  evidences: item.evidences || [],
  traceability: item.traceability || "",
});

// Fetch change requests
const fetchChangeRequests = async (): Promise<MultiStandardChangeRequest[]> => {
  const { data, error } = await supabase
    .from('change_requests')
    .select('*')
    .order('created_date', { ascending: false });
  
  if (error) throw new Error(error.message);
  return data.map(mapChangeRequestData);
};

// Fetch change type templates
const fetchChangeTypeTemplates = async (): Promise<ChangeTypeTemplate[]> => {
  const { data, error } = await supabase
    .from('change_type_templates')
    .select('*')
    .order('template_name');
  if (error) throw new Error(error.message);
  // Fix: strict enum conversion for applicable_standards & parse JSON
  return data.map((tpl: any) => ({
    ...tpl,
    applicable_standards: toChangeStandardArray(tpl.applicable_standards as string[]),
    required_fields: Array.isArray(tpl.required_fields) ? tpl.required_fields : (tpl.required_fields ? JSON.parse(tpl.required_fields) : []),
    approval_workflow: typeof tpl.approval_workflow === "object" ? tpl.approval_workflow : (tpl.approval_workflow ? JSON.parse(tpl.approval_workflow) : {}),
    assessment_criteria: typeof tpl.assessment_criteria === "object" ? tpl.assessment_criteria : (tpl.assessment_criteria ? JSON.parse(tpl.assessment_criteria) : {}),
  }));
};

// Fetch specialized approvers
const fetchSpecializedApprovers = async (): Promise<SpecializedApprover[]> => {
  const { data, error } = await supabase
    .from('specialized_approvers')
    .select('*')
    .eq('active', true)
    .order('user_name');
  if (error) throw new Error(error.message);
  // Convert specialization and applicable_standards to types
  return data.map((approver: any) => ({
    ...approver,
    applicable_standards: toChangeStandardArray(approver.applicable_standards || ['ISO_9001']),
    specialization: toSpecializationType(approver.specialization)
  }));
};

// Fetch internal users
const fetchInternalUsers = async (): Promise<InternalUser[]> => {
  const { data, error } = await supabase
    .from('users_auth')
    .select('id, username, email, full_name, role')
    .eq('active', true)
    .order('username');
  
  if (error) throw new Error(error.message);
  return data || [];
};

export const useMultiStandardChangeManagement = () => {
  const [filters, setFilters] = useState<ChangeFilters>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries
  const changeRequestsQuery = useQuery({
    queryKey: ['changeRequests'],
    queryFn: fetchChangeRequests
  });

  const templatesQuery = useQuery({
    queryKey: ['changeTypeTemplates'],
    queryFn: fetchChangeTypeTemplates
  });

  const approversQuery = useQuery({
    queryKey: ['specializedApprovers'],
    queryFn: fetchSpecializedApprovers
  });

  const internalUsersQuery = useQuery({
    queryKey: ['internalUsers'],
    queryFn: fetchInternalUsers
  });

  // Create change request mutation
  const createChangeRequestMutation = useMutation({
    mutationFn: async (changeRequest: Partial<MultiStandardChangeRequest>) => {
      const insertObj = {
        code: changeRequest.code,
        title: changeRequest.title,
        proposer_id: changeRequest.proposer_id || 'current_user',
        proposer_name: changeRequest.proposer_name || 'Usuário Atual',
        description: changeRequest.description,
        reason: changeRequest.reason,
        intended_outcome: changeRequest.intended_outcome,
        estimated_time_value: changeRequest.estimated_time_value || 1,
        estimated_time_unit: changeRequest.estimated_time_unit || 'Days',
        resources: changeRequest.resources,
        estimated_costs: changeRequest.estimated_costs || 0,
        stakeholders_impact: changeRequest.stakeholders_impact,
        operational_impact: changeRequest.operational_impact,
        action_plan: changeRequest.action_plan,
        applicable_standards: changeRequest.applicable_standards || ['ISO_9001'],
        change_type: changeRequest.change_type || 'organizacional',
        environmental_assessment: changeRequest.environmental_assessment ? (changeRequest.environmental_assessment as any) : {},
        safety_assessment: changeRequest.safety_assessment ? (changeRequest.safety_assessment as any) : {},
        quality_assessment: changeRequest.quality_assessment ? (changeRequest.quality_assessment as any) : {},
        specialized_approvers: changeRequest.specialized_approvers ? (changeRequest.specialized_approvers as any) : [],
        template_type: changeRequest.template_type || 'standard',
        traceability: changeRequest.traceability ?? "",
        evidences: changeRequest.evidences ? (changeRequest.evidences as any) : [],
      };
      const { data, error } = await supabase
        .from('change_requests')
        .insert(insertObj)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return mapChangeRequestData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['changeRequests'] });
      toast({
        title: "Sucesso",
        description: "Solicitação de mudança criada com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: `Erro ao criar solicitação: ${error.message}`,
        variant: "destructive",
      });
    }
  });

  // Update change request mutation
  const updateChangeRequestMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<MultiStandardChangeRequest> }) => {
      const updateObj = {
        ...updates,
        environmental_assessment: updates.environmental_assessment ? (updates.environmental_assessment as any) : {},
        safety_assessment: updates.safety_assessment ? (updates.safety_assessment as any) : {},
        quality_assessment: updates.quality_assessment ? (updates.quality_assessment as any) : {},
        specialized_approvers: updates.specialized_approvers ? (updates.specialized_approvers as any) : [],
        evidences: updates.evidences ? (updates.evidences as any) : [],
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await supabase
        .from('change_requests')
        .update(updateObj)
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return mapChangeRequestData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['changeRequests'] });
      toast({
        title: "Sucesso",
        description: "Solicitação de mudança atualizada com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: `Erro ao atualizar solicitação: ${error.message}`,
        variant: "destructive",
      });
    }
  });

  // Generate code
  const generateCode = (prefix: string = "MC") => {
    const count = changeRequestsQuery.data?.length || 0;
    return `${prefix}-${String(count + 1).padStart(4, '0')}`;
  };

  // Filter change requests
  const getFilteredChangeRequests = () => {
    if (!changeRequestsQuery.data) return [];

    let filtered = changeRequestsQuery.data;

    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(cr => 
        cr.title.toLowerCase().includes(searchLower) ||
        cr.code.toLowerCase().includes(searchLower) ||
        cr.proposer_name?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.status) {
      filtered = filtered.filter(cr => cr.status === filters.status);
    }

    if (filters.applicable_standards?.length) {
      filtered = filtered.filter(cr => 
        cr.applicable_standards.some(standard => filters.applicable_standards!.includes(standard))
      );
    }

    if (filters.change_type) {
      filtered = filtered.filter(cr => cr.change_type === filters.change_type);
    }

    return filtered;
  };

  // Get statistics
  const getStatistics = () => {
    const data = changeRequestsQuery.data || [];
    
    return {
      total: data.length,
      byStatus: {
        draft: data.filter(cr => cr.status === 'Draft').length,
        pending: data.filter(cr => cr.status === 'Pending').length,
        approved: data.filter(cr => cr.status === 'Approved').length,
        implemented: data.filter(cr => cr.status === 'Implemented').length,
        rejected: data.filter(cr => cr.status === 'Rejected').length
      },
      byStandard: {
        iso9001: data.filter(cr => cr.applicable_standards.includes('ISO_9001')).length,
        iso14001: data.filter(cr => cr.applicable_standards.includes('ISO_14001')).length,
        iso45001: data.filter(cr => cr.applicable_standards.includes('ISO_45001')).length
      },
      byType: data.reduce((acc, cr) => {
        acc[cr.change_type] = (acc[cr.change_type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };
  };

  // Get templates by standards
  const getTemplatesByStandards = (standards: ChangeStandard[]) => {
    if (!templatesQuery.data) return [];
    
    return templatesQuery.data.filter(template =>
      template.applicable_standards.some(standard => standards.includes(standard))
    );
  };

  // Get approvers by standards
  const getApproversByStandards = (standards: ChangeStandard[]) => {
    if (!approversQuery.data) return [];
    
    return approversQuery.data.filter(approver =>
      approver.applicable_standards.some(standard => standards.includes(standard))
    );
  };

  return {
    // Data
    changeRequests: getFilteredChangeRequests(),
    templates: templatesQuery.data || [],
    approvers: approversQuery.data || [],
    internalUsers: internalUsersQuery.data || [],
    
    // Loading states
    isLoading: changeRequestsQuery.isLoading || templatesQuery.isLoading || approversQuery.isLoading || internalUsersQuery.isLoading,
    
    // Mutations
    createChangeRequest: createChangeRequestMutation.mutateAsync,
    updateChangeRequest: updateChangeRequestMutation.mutateAsync,
    isCreating: createChangeRequestMutation.isPending,
    isUpdating: updateChangeRequestMutation.isPending,
    
    // Filters
    filters,
    setFilters,
    
    // Utilities
    generateCode,
    getStatistics,
    getTemplatesByStandards,
    getApproversByStandards
  };
};
