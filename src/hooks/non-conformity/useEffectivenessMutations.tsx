
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NonConformityEffectiveness } from "@/types/non-conformity";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export function useEffectivenessMutations() {
  const queryClient = useQueryClient();

  // Add effectiveness evaluation
  const addEffectivenessEvaluation = useMutation({
    mutationFn: async (evaluation: Omit<NonConformityEffectiveness, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from("non_conformity_effectiveness")
        .insert(evaluation)
        .select()
        .single();

      if (error) {
        console.error("Error adding effectiveness evaluation:", error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast({
        title: "Avaliação de eficácia adicionada",
        description: "A avaliação de eficácia foi adicionada com sucesso.",
      });
    }
  });

  return {
    addEffectivenessEvaluation
  };
}
