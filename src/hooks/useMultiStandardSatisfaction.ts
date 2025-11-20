
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { 
  MultiStandardSurvey, 
  MultiStandardResponse,
  Stakeholder,
  SurveyQuestionTemplate,
  SatisfactionKPI,
  SatisfactionStandard,
  SurveyType
} from "@/types/multi-standard-satisfaction";

export const useMultiStandardSatisfaction = () => {
  const [filters, setFilters] = useState<{
    standards?: SatisfactionStandard[];
    survey_type?: SurveyType;
    status?: string;
    search?: string;
  }>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Buscar pesquisas multi-standard
  const surveysQuery = useQuery({
    queryKey: ['multiStandardSurveys', filters],
    queryFn: async () => {
      let query = supabase
        .from('customer_satisfaction_surveys')
        .select('*')
        .order('created_at', { ascending: false });

      if (filters.standards?.length) {
        query = query.overlaps('applicable_standards', filters.standards);
      }

      if (filters.survey_type) {
        query = query.eq('survey_type', filters.survey_type);
      }

      if (filters.status) {
        query = query.eq('status', filters.status);
      }

      if (filters.search) {
        query = query.ilike('title', `%${filters.search}%`);
      }

      const { data, error } = await query;
      
      if (error) throw new Error(error.message);
      return (data as any[])?.map(item => ({
        ...item,
        stakeholder_categories: typeof item.stakeholder_categories === 'string' 
          ? JSON.parse(item.stakeholder_categories) 
          : item.stakeholder_categories || { internal: [], external: [] }
      })) as MultiStandardSurvey[];
    }
  });

  // Buscar respostas
  const responsesQuery = useQuery({
    queryKey: ['multiStandardResponses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customer_satisfaction_responses')
        .select('*')
        .order('submitted_at', { ascending: false });
      
      if (error) throw new Error(error.message);
      return data as MultiStandardResponse[];
    }
  });

  // Buscar partes interessadas
  const stakeholdersQuery = useQuery({
    queryKey: ['stakeholders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stakeholders')
        .select('*')
        .eq('is_active', true)
        .order('name');
      
      if (error) throw new Error(error.message);
      return data as Stakeholder[];
    }
  });

  // Buscar templates de questionários
  const questionTemplatesQuery = useQuery({
    queryKey: ['surveyQuestionTemplates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('survey_question_templates')
        .select('*')
        .order('standard', { ascending: true })
        .order('order_index', { ascending: true });
      
      if (error) throw new Error(error.message);
      return data as SurveyQuestionTemplate[];
    }
  });

  // Buscar KPIs
  const kpisQuery = useQuery({
    queryKey: ['satisfactionKPIs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('satisfaction_kpis')
        .select('*')
        .order('standard', { ascending: true });
      
      if (error) throw new Error(error.message);
      return data as SatisfactionKPI[];
    }
  });

  // Criar pesquisa
  const createSurveyMutation = useMutation({
    mutationFn: async (survey: Omit<MultiStandardSurvey, 'id' | 'created_at' | 'updated_at' | 'total_sent' | 'total_responses'>) => {
      const { data, error } = await supabase
        .from('customer_satisfaction_surveys')
        .insert({
          title: survey.title,
          description: survey.description,
          applicable_standards: survey.applicable_standards,
          survey_type: survey.survey_type,
          stakeholder_categories: survey.stakeholder_categories,
          environmental_fields: survey.environmental_fields,
          safety_fields: survey.safety_fields,
          geographic_areas: survey.geographic_areas,
          work_positions: survey.work_positions,
          worker_categories: survey.worker_categories,
          status: survey.status,
          created_by: survey.created_by,
          expires_at: survey.expires_at,
          response_deadline: survey.response_deadline,
          email_config: survey.email_config,
          target_clients: survey.target_clients
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['multiStandardSurveys'] });
      toast({
        title: "Sucesso",
        description: "Pesquisa criada com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: `Erro ao criar pesquisa: ${error.message}`,
        variant: "destructive",
      });
    }
  });

  // Atualizar pesquisa
  const updateSurveyMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<MultiStandardSurvey> }) => {
      const { data, error } = await supabase
        .from('customer_satisfaction_surveys')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['multiStandardSurveys'] });
      toast({
        title: "Sucesso",
        description: "Pesquisa atualizada com sucesso.",
      });
    }
  });

  // Criar parte interessada
  const createStakeholderMutation = useMutation({
    mutationFn: async (stakeholder: Omit<Stakeholder, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('stakeholders')
        .insert({
          name: stakeholder.name,
          category: stakeholder.category,
          type: stakeholder.type,
          applicable_standards: stakeholder.applicable_standards,
          contact_info: stakeholder.contact_info,
          geographic_location: stakeholder.geographic_location,
          department: stakeholder.department,
          position: stakeholder.position,
          is_active: stakeholder.is_active ?? true
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stakeholders'] });
      toast({
        title: "Sucesso",
        description: "Parte interessada criada com sucesso.",
      });
    }
  });

  // Obter templates por norma e tipo
  const getTemplatesByStandardAndType = (standard: SatisfactionStandard, surveyType: SurveyType) => {
    return questionTemplatesQuery.data?.filter(t => 
      t.standard === standard && t.survey_type === surveyType
    ) || [];
  };

  // Obter KPIs por norma
  const getKPIsByStandard = (standard: SatisfactionStandard) => {
    return kpisQuery.data?.filter(k => k.standard === standard) || [];
  };

  // Obter partes interessadas por norma
  const getStakeholdersByStandard = (standard: SatisfactionStandard) => {
    return stakeholdersQuery.data?.filter(s => 
      s.applicable_standards.includes(standard)
    ) || [];
  };

  // Calcular estatísticas
  const getStatistics = () => {
    const surveys = surveysQuery.data || [];
    const responses = responsesQuery.data || [];

    return {
      total_surveys: surveys.length,
      by_standard: {
        iso9001: surveys.filter(s => s.applicable_standards.includes('ISO_9001')).length,
        iso14001: surveys.filter(s => s.applicable_standards.includes('ISO_14001')).length,
        iso45001: surveys.filter(s => s.applicable_standards.includes('ISO_45001')).length,
      },
      by_type: {
        customer_satisfaction: surveys.filter(s => s.survey_type === 'customer_satisfaction').length,
        environmental: surveys.filter(s => s.survey_type.includes('environmental')).length,
        safety: surveys.filter(s => s.survey_type.includes('safety')).length,
      },
      total_responses: responses.length,
      response_rate: surveys.length > 0 ? (responses.length / surveys.reduce((sum, s) => sum + s.total_sent, 0)) * 100 : 0,
      average_satisfaction: responses.length > 0 ? 
        responses.reduce((sum, r) => sum + (r.overall_satisfaction || 0), 0) / responses.length : 0
    };
  };

  return {
    // Dados
    surveys: surveysQuery.data || [],
    responses: responsesQuery.data || [],
    stakeholders: stakeholdersQuery.data || [],
    questionTemplates: questionTemplatesQuery.data || [],
    kpis: kpisQuery.data || [],
    
    // Estados de carregamento
    isLoading: surveysQuery.isLoading || responsesQuery.isLoading || stakeholdersQuery.isLoading,
    
    // Mutações
    createSurvey: createSurveyMutation.mutateAsync,
    updateSurvey: updateSurveyMutation.mutateAsync,
    createStakeholder: createStakeholderMutation.mutateAsync,
    
    // Estados das mutações
    isCreating: createSurveyMutation.isPending,
    isUpdating: updateSurveyMutation.isPending,
    
    // Filtros
    filters,
    setFilters,
    
    // Utilitários
    getTemplatesByStandardAndType,
    getKPIsByStandard,
    getStakeholdersByStandard,
    getStatistics
  };
};
