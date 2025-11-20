
import { useQuery } from "@tanstack/react-query";
import { 
  NonConformity, 
  NonConformityImmediateAction, 
  NonConformityCauseAnalysis,
  NonConformityCorrectiveAction,
  NonConformityEffectiveness,
  NonConformityStatistics,
  NonConformityOrigin,
  
  Department,
  User
} from "@/types/non-conformity";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";

export function useNonConformityQueries() {
  const { session } = useAuth();
  const clientId = (session as any)?.client_id;
  // Fetch all non-conformities
  const { data: nonConformities, isLoading: isLoadingNonConformities, error: nonConformitiesError } = useQuery({
    queryKey: ["nonConformities", clientId],
    queryFn: async () => {
      console.log("Fetching all non-conformities");
      const { data, error } = await supabase
        .from("non_conformities")
        .select(`
          *,
          origin:origin_id(id, name)
        `)
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching non-conformities:", error);
        throw error;
      }

      console.log("Fetched non-conformities:", data);
      return data as NonConformity[];
    },
    staleTime: 5 * 60 * 1000,
    enabled: !!clientId,
  });

  // Fetch origins
  const { data: origins, isLoading: isLoadingOrigins } = useQuery({
    queryKey: ["nonConformityOrigins", clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("non_conformity_origins")
        .select("*")
        .eq("active", true)
        .eq("client_id", clientId)
        .order("name");

      if (error) {
        console.error("Error fetching origins:", error);
        throw error;
      }

      return data as NonConformityOrigin[];
    },
    staleTime: 10 * 60 * 1000,
    enabled: !!clientId,
  });

  // Fetch types
  const { data: types, isLoading: isLoadingTypes } = useQuery({
    queryKey: ["nonConformityTypes", clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("non_conformity_types")
        .select("name, active")
        .eq("active", true)
        .eq("client_id", clientId)
        .order("name");
      if (error) {
        throw error;
      }
      return (data || []).map((t: any) => t.name) as string[];
    },
    staleTime: 10 * 60 * 1000,
    enabled: !!clientId,
  });

  // Fetch departments
  const { data: departments, isLoading: isLoadingDepartments } = useQuery({
    queryKey: ["departments", clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("departments")
        .select("*")
        .eq("client_id", clientId)
        .order("name");

      if (error) {
        console.error("Error fetching departments:", error);
        throw error;
      }

      return data as Department[];
    },
    staleTime: 15 * 60 * 1000,
    enabled: !!clientId,
  });

  // Fetch users via Edge Function (Service Role) to bypass RLS
  const { data: users, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["users", clientId],
    queryFn: async () => {
      try {
        const resp = await (supabase as any).functions.invoke('admin-get-users', { body: { client_id: clientId } });
        const rows = resp?.data?.users || [];
        return rows as User[];
      } catch (e) {
        const { data, error } = await supabase
          .from("users_auth")
          .select("id, username, email")
          .eq("active", true)
          .eq("client_id", clientId)
          .order("username");
        if (error) throw error;
        return data as User[];
      }
    },
    staleTime: 15 * 60 * 1000,
    enabled: !!clientId,
  });

  // Fetch statistics - temporarily generate mock data since the function doesn't exist
  const { data: statistics, isLoading: isLoadingStatistics } = useQuery({
    queryKey: ["nonConformityStatistics"],
    queryFn: async () => {
      // Generate mock statistics until the stored procedure is created
      const mockStatistics: NonConformityStatistics = {
        total: nonConformities?.length || 0,
        open: nonConformities?.filter(item => item.status === 'Aberta')?.length || 0,
        closed: nonConformities?.filter(item => item.status === 'Encerrada')?.length || 0,
        cancelled: nonConformities?.filter(item => item.status === 'Cancelada')?.length || 0,
        by_stage: {
          identification: nonConformities?.filter(item => item.current_stage === 1)?.length || 0,
          immediate_action: nonConformities?.filter(item => item.current_stage === 2)?.length || 0,
          cause_analysis: nonConformities?.filter(item => item.current_stage === 3)?.length || 0,
          corrective_action: nonConformities?.filter(item => item.current_stage === 4)?.length || 0,
          effectiveness_evaluation: nonConformities?.filter(item => item.current_stage === 5)?.length || 0,
        },
        by_origin: {},
        by_month: {},
      };
      
      return mockStatistics;
    },
    enabled: !!nonConformities, // Só executar quando nonConformities estiverem carregados
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Função de busca otimizada para uma única não conformidade com todos os dados relacionados
  const fetchNonConformityById = async (id: string) => {
    console.log(`Fetching non-conformity details for ID: ${id}`);
    
    try {
      // Buscar não conformidade com lógica de retry
      let attempts = 0;
      const maxAttempts = 3;
      let nonConformity = null;
      let error = null;
      let backoff = 500; // Tempo inicial de espera em ms
      
      while (attempts < maxAttempts && !nonConformity) {
        attempts++;
        console.log(`Attempt ${attempts} to fetch non-conformity with ID: ${id}`);
        
        try {
          const { data, error: fetchError } = await supabase
            .from("non_conformities")
            .select(`
              *,
              origin:origin_id(id, name)
            `)
            .eq("id", id)
            .eq("client_id", clientId)
            .maybeSingle();
          
          if (fetchError) {
            error = fetchError;
            console.error(`Error on attempt ${attempts}:`, fetchError);
            
            // Esperar antes de tentar novamente com backoff exponencial
            if (attempts < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, backoff));
              backoff *= 2; // Dobrar o tempo de espera a cada tentativa
            }
          } else if (data) {
            nonConformity = data;
            break;
          } else {
            console.log(`No data returned on attempt ${attempts}`);
            
            if (attempts < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, backoff));
              backoff *= 2;
            }
          }
        } catch (unexpectedError) {
          console.error(`Unexpected error on attempt ${attempts}:`, unexpectedError);
          error = unexpectedError;
          
          if (attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, backoff));
            backoff *= 2;
          }
        }
      }

      if (!nonConformity) {
        console.error("Failed to fetch non-conformity after retries. Error:", error);
        throw new Error("Não conformidade não encontrada após múltiplas tentativas");
      }

      console.log("Fetched non-conformity details:", nonConformity);

      // Enriquecer com dados do criador (username/email)
      try {
        const creatorId = (nonConformity as any)?.created_by;
        if (creatorId) {
          const resp = await (supabase as any).functions.invoke('admin-get-user', { body: { id: creatorId } });
          const creator = resp?.data?.user;
          if (creator) {
            (nonConformity as any).created_by_user = {
              id: creator.id,
              username: creator.username,
              email: creator.email,
            };
          }
        }
      } catch (e) {
        console.warn('Failed to fetch creator user info', e);
      }

      // Buscar ações imediatas
      const { data: immediateActions, error: immediateActionsError } = await supabase
        .from("non_conformity_immediate_actions")
        .select("*")
        .eq("non_conformity_id", id)
        .eq("client_id", clientId)
        .order("created_at");

      if (immediateActionsError) {
        console.error("Error fetching immediate actions:", immediateActionsError);
        throw immediateActionsError;
      }

      // Buscar análise de causa
      const { data: causeAnalysis, error: causeAnalysisError } = await supabase
        .from("non_conformity_cause_analysis")
        .select("*")
        .eq("non_conformity_id", id)
        .eq("client_id", clientId)
        .order("created_at");

      if (causeAnalysisError) {
        console.error("Error fetching cause analysis:", causeAnalysisError);
        throw causeAnalysisError;
      }

      // Buscar ações corretivas
      const { data: correctiveActions, error: correctiveActionsError } = await supabase
        .from("non_conformity_corrective_actions")
        .select("*")
        .eq("non_conformity_id", id)
        .eq("client_id", clientId)
        .order("created_at");

      if (correctiveActionsError) {
        console.error("Error fetching corrective actions:", correctiveActionsError);
        throw correctiveActionsError;
      }

      // Buscar avaliação de eficácia
      const { data: effectiveness, error: effectivenessError } = await supabase
        .from("non_conformity_effectiveness")
        .select("*")
        .eq("non_conformity_id", id)
        .eq("client_id", clientId)
        .order("created_at");

      if (effectivenessError) {
        console.error("Error fetching effectiveness evaluation:", effectivenessError);
        throw effectivenessError;
      }

      return {
        nonConformity: nonConformity as NonConformity,
        immediateActions: immediateActions as NonConformityImmediateAction[] || [],
        causeAnalysis: causeAnalysis as NonConformityCauseAnalysis[] || [],
        correctiveActions: correctiveActions as NonConformityCorrectiveAction[] || [],
        effectiveness: effectiveness as NonConformityEffectiveness[] || []
      };
    } catch (error) {
      console.error("Error in fetchNonConformityById:", error);
      throw error;
    }
  };

  return {
    nonConformities,
    origins,
    types,
    departments,
    users,
    statistics,
    isLoadingNonConformities,
    isLoadingOrigins,
    isLoadingTypes,
    isLoadingDepartments,
    isLoadingUsers,
    isLoadingStatistics,
    fetchNonConformityById
  };
}
