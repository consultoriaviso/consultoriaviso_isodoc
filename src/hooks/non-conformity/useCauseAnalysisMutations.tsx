
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NonConformityCauseAnalysis } from "@/types/non-conformity";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export function useCauseAnalysisMutations() {
  const queryClient = useQueryClient();

  // Add cause analysis
  const addCauseAnalysis = useMutation({
    mutationFn: async (analysis: Omit<NonConformityCauseAnalysis, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from("non_conformity_cause_analysis")
        .insert(analysis)
        .select()
        .single();

      if (error) {
        console.error("Error adding cause analysis:", error);
        throw error;
      }

      // If this is the first analysis, update non-conformity stage to 3
      const { data: nonConformity, error: ncError } = await supabase
        .from("non_conformities")
        .select("current_stage")
        .eq("id", analysis.non_conformity_id)
        .single();

      if (ncError) {
        console.error("Error fetching non-conformity:", ncError);
      } else if (nonConformity.current_stage === 2) {
        await supabase
          .from("non_conformities")
          .update({ current_stage: 3 })
          .eq("id", analysis.non_conformity_id);
      }

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast({
        title: "Análise de causa adicionada",
        description: "A análise de causa foi adicionada com sucesso.",
      });
    }
  });

  return {
    addCauseAnalysis
  };
}
