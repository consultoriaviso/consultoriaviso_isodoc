
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { 
  MultiStandardSupplier, 
  MultiStandardSupplierEvaluation,
  SupplierFilters,
  SupplierStatistics,
  SupplierAlert,
  EvaluationCriterionByStandard,
  RequiredDocument,
  SupplierStandard,
  SupplierCategory,
  CriticalityLevel
} from "@/types/multi-standard-supplier";
import { Json } from "@/integrations/supabase/types";
import { mapMethodToDatabaseMethod } from "@/utils/supplierEvaluationUtils";

// Adaptar dados do Supabase para o tipo MultiStandardSupplier
const adaptSupplierData = (data: any): MultiStandardSupplier => ({
  id: data.id,
  name: data.name,
  tax_id: data.tax_id,
  type: data.type,
  email: data.email,
  phone: data.phone,
  responsible: data.responsible,
  location: data.location,
  document_urls: data.document_urls || [],
  evaluation_criteria: Array.isArray(data.evaluation_criteria) 
    ? data.evaluation_criteria 
    : (typeof data.evaluation_criteria === 'object' && data.evaluation_criteria !== null)
      ? Object.values(data.evaluation_criteria) 
      : [],
  status: data.status,
  last_evaluation_date: data.last_evaluation_date,
  next_evaluation_date: data.next_evaluation_date,
  evaluation_frequency: data.evaluation_frequency,
  created_at: data.created_at,
  updated_at: data.updated_at,
  created_by: data.created_by,
  applicable_standards: data.applicable_standards || ['ISO_9001'],
  supplier_category: data.supplier_category || 'quality',
  certifications: Array.isArray(data.certifications) ? data.certifications : [],
  environmental_licenses: Array.isArray(data.environmental_licenses) ? data.environmental_licenses : [],
  safety_certifications: Array.isArray(data.safety_certifications) ? data.safety_certifications : [],
  legal_requirements: Array.isArray(data.legal_requirements) ? data.legal_requirements : [],
  criticality_level: data.criticality_level || 'medium',
  monitoring_frequency: data.monitoring_frequency || 180
});

const adaptEvaluationData = (data: any): MultiStandardSupplierEvaluation => ({
  id: data.id,
  supplier_id: data.supplier_id,
  date: data.date,
  method: data.method,
  scores: data.scores,
  final_score: data.final_score,
  evidence_urls: data.evidence_urls,
  status: data.status,
  responsible_id: data.responsible_id,
  created_at: data.created_at,
  updated_at: data.updated_at,
  environmental_assessment: data.environmental_assessment || {},
  safety_assessment: data.safety_assessment || {},
  legal_compliance_check: data.legal_compliance_check || {},
  certification_verification: data.certification_verification || {},
  improvement_recommendations: data.improvement_recommendations || []
});

// Convert complex objects to JSON for Supabase
const prepareSupplierForInsert = (supplier: Partial<MultiStandardSupplier>) => ({
  name: supplier.name,
  tax_id: supplier.tax_id,
  type: supplier.type,
  email: supplier.email,
  phone: supplier.phone,
  responsible: supplier.responsible,
  location: supplier.location,
  document_urls: supplier.document_urls,
  evaluation_criteria: supplier.evaluation_criteria as Json,
  status: supplier.status || 'UnderEvaluation',
  evaluation_frequency: supplier.evaluation_frequency || 180,
  applicable_standards: supplier.applicable_standards,
  supplier_category: supplier.supplier_category,
  certifications: supplier.certifications ? supplier.certifications as unknown as Json : null,
  environmental_licenses: supplier.environmental_licenses ? supplier.environmental_licenses as unknown as Json : null,
  safety_certifications: supplier.safety_certifications ? supplier.safety_certifications as unknown as Json : null,
  legal_requirements: supplier.legal_requirements ? supplier.legal_requirements as unknown as Json : null,
  criticality_level: supplier.criticality_level,
  monitoring_frequency: supplier.monitoring_frequency
});

const prepareEvaluationForInsert = (evaluation: Partial<MultiStandardSupplierEvaluation>) => ({
  supplier_id: evaluation.supplier_id,
  date: evaluation.date,
  method: evaluation.method ? mapMethodToDatabaseMethod(evaluation.method as any) : 'Test',
  scores: evaluation.scores as Json,
  final_score: evaluation.final_score,
  evidence_urls: evaluation.evidence_urls,
  status: evaluation.status,
  responsible_id: evaluation.responsible_id,
  environmental_assessment: evaluation.environmental_assessment as Json,
  safety_assessment: evaluation.safety_assessment as Json,
  legal_compliance_check: evaluation.legal_compliance_check as Json,
  certification_verification: evaluation.certification_verification as Json,
  improvement_recommendations: evaluation.improvement_recommendations
});

export const useMultiStandardSuppliers = () => {
  const [filters, setFilters] = useState<SupplierFilters>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Buscar fornecedores
  const suppliersQuery = useQuery({
    queryKey: ['multiStandardSuppliers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name');
      
      if (error) throw new Error(error.message);
      return data.map(adaptSupplierData);
    }
  });

  // Buscar avaliações
  const evaluationsQuery = useQuery({
    queryKey: ['supplierEvaluations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('supplier_evaluations')
        .select('*')
        .order('date', { ascending: false });
      
      if (error) throw new Error(error.message);
      return data.map(adaptEvaluationData);
    }
  });

  // Buscar alertas
  const alertsQuery = useQuery({
    queryKey: ['supplierAlerts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('supplier_alerts')
        .select('*')
        .eq('resolved', false)
        .order('priority', { ascending: false });
      
      if (error) throw new Error(error.message);
      return data as SupplierAlert[];
    }
  });

  // Buscar critérios por norma
  const criteriaQuery = useQuery({
    queryKey: ['evaluationCriteriaByStandard'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('supplier_evaluation_criteria_by_standard')
        .select('*')
        .order('standard', { ascending: true });
      
      if (error) throw new Error(error.message);
      return data as EvaluationCriterionByStandard[];
    }
  });

  // Buscar documentos obrigatórios
  const requiredDocumentsQuery = useQuery({
    queryKey: ['requiredDocuments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('supplier_required_documents')
        .select('*')
        .order('supplier_category', { ascending: true });
      
      if (error) throw new Error(error.message);
      return data as RequiredDocument[];
    }
  });

  // Criar fornecedor
  const createSupplierMutation = useMutation({
    mutationFn: async (supplier: Partial<MultiStandardSupplier>) => {
      const insertData = prepareSupplierForInsert(supplier);
      
      const { data, error } = await supabase
        .from('suppliers')
        .insert(insertData)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return adaptSupplierData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['multiStandardSuppliers'] });
      toast({
        title: "Sucesso",
        description: "Fornecedor criado com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: `Erro ao criar fornecedor: ${error.message}`,
        variant: "destructive",
      });
    }
  });

  // Atualizar fornecedor
  const updateSupplierMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<MultiStandardSupplier> }) => {
      const updateData = {
        ...prepareSupplierForInsert(updates),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('suppliers')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return adaptSupplierData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['multiStandardSuppliers'] });
      toast({
        title: "Sucesso",
        description: "Fornecedor atualizado com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: `Erro ao atualizar fornecedor: ${error.message}`,
        variant: "destructive",
      });
    }
  });

  // Criar avaliação
  const createEvaluationMutation = useMutation({
    mutationFn: async (evaluation: Partial<MultiStandardSupplierEvaluation>) => {
      const insertData = prepareEvaluationForInsert(evaluation);

      const { data, error } = await supabase
        .from('supplier_evaluations')
        .insert(insertData)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return adaptEvaluationData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplierEvaluations'] });
      toast({
        title: "Sucesso",
        description: "Avaliação criada com sucesso.",
      });
    }
  });

  // Resolver alerta
  const resolveAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      const { error } = await supabase
        .from('supplier_alerts')
        .update({ 
          resolved: true, 
          resolved_at: new Date().toISOString() 
        })
        .eq('id', alertId);

      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplierAlerts'] });
      toast({
        title: "Sucesso",
        description: "Alerta resolvido com sucesso.",
      });
    }
  });

  // Filtrar fornecedores
  const getFilteredSuppliers = () => {
    if (!suppliersQuery.data) return [];

    let filtered = suppliersQuery.data;

    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(supplier => 
        supplier.name.toLowerCase().includes(searchLower) ||
        supplier.tax_id.toLowerCase().includes(searchLower) ||
        supplier.responsible?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.applicable_standards?.length) {
      filtered = filtered.filter(supplier => 
        supplier.applicable_standards.some(standard => 
          filters.applicable_standards!.includes(standard)
        )
      );
    }

    if (filters.supplier_category) {
      filtered = filtered.filter(supplier => 
        supplier.supplier_category === filters.supplier_category
      );
    }

    if (filters.criticality_level) {
      filtered = filtered.filter(supplier => 
        supplier.criticality_level === filters.criticality_level
      );
    }

    if (filters.status) {
      filtered = filtered.filter(supplier => supplier.status === filters.status);
    }

    return filtered;
  };

  // Obter estatísticas
  const getStatistics = (): SupplierStatistics => {
    const suppliers = suppliersQuery.data || [];
    const alerts = alertsQuery.data || [];

    return {
      total: suppliers.length,
      byStandard: {
        iso9001: suppliers.filter(s => s.applicable_standards.includes('ISO_9001')).length,
        iso14001: suppliers.filter(s => s.applicable_standards.includes('ISO_14001')).length,
        iso45001: suppliers.filter(s => s.applicable_standards.includes('ISO_45001')).length,
        integrated: suppliers.filter(s => s.supplier_category === 'integrated').length
      },
      byCategory: {
        quality: suppliers.filter(s => s.supplier_category === 'quality').length,
        environmental: suppliers.filter(s => s.supplier_category === 'environmental').length,
        safety: suppliers.filter(s => s.supplier_category === 'safety').length,
        integrated: suppliers.filter(s => s.supplier_category === 'integrated').length
      },
      byCriticality: {
        low: suppliers.filter(s => s.criticality_level === 'low').length,
        medium: suppliers.filter(s => s.criticality_level === 'medium').length,
        high: suppliers.filter(s => s.criticality_level === 'high').length,
        critical: suppliers.filter(s => s.criticality_level === 'critical').length
      },
      byStatus: {
        approved: suppliers.filter(s => s.status === 'Approved').length,
        underEvaluation: suppliers.filter(s => s.status === 'UnderEvaluation').length,
        conditional: suppliers.filter(s => s.status === 'Conditional').length,
        rejected: suppliers.filter(s => s.status === 'Rejected').length,
        suspended: suppliers.filter(s => s.status === 'Suspended').length
      },
      alerts: {
        total: alerts.length,
        critical: alerts.filter(a => a.priority === 'critical').length,
        high: alerts.filter(a => a.priority === 'high').length,
        medium: alerts.filter(a => a.priority === 'medium').length,
        low: alerts.filter(a => a.priority === 'low').length
      },
      compliance: {
        compliant: 0, // Implementar lógica baseada em certificações válidas
        nonCompliant: 0,
        pending: 0
      }
    };
  };

  // Obter critérios por norma e categoria
  const getCriteriaByStandardAndCategory = (standard: SupplierStandard, category: SupplierCategory) => {
    return criteriaQuery.data?.filter(c => 
      c.standard === standard && c.supplier_category === category
    ) || [];
  };

  // Obter documentos obrigatórios por categoria
  const getRequiredDocumentsByCategory = (category: SupplierCategory, standard: SupplierStandard) => {
    return requiredDocumentsQuery.data?.filter(d => 
      d.supplier_category === category && d.applicable_standard === standard
    ) || [];
  };

  return {
    // Dados
    suppliers: getFilteredSuppliers(),
    evaluations: evaluationsQuery.data || [],
    alerts: alertsQuery.data || [],
    criteria: criteriaQuery.data || [],
    requiredDocuments: requiredDocumentsQuery.data || [],
    
    // Estados de carregamento
    isLoading: suppliersQuery.isLoading || evaluationsQuery.isLoading || alertsQuery.isLoading,
    
    // Mutações
    createSupplier: createSupplierMutation.mutateAsync,
    updateSupplier: updateSupplierMutation.mutateAsync,
    createEvaluation: createEvaluationMutation.mutateAsync,
    resolveAlert: resolveAlertMutation.mutateAsync,
    
    // Estados das mutações
    isCreating: createSupplierMutation.isPending,
    isUpdating: updateSupplierMutation.isPending,
    
    // Filtros
    filters,
    setFilters,
    
    // Utilitários
    getStatistics,
    getCriteriaByStandardAndCategory,
    getRequiredDocumentsByCategory
  };
};
