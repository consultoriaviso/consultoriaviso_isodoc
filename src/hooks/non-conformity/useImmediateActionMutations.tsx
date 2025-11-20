
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NonConformityImmediateAction } from "@/types/non-conformity";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export function useImmediateActionMutations() {
  const queryClient = useQueryClient();

  // Add immediate action
  const addImmediateAction = useMutation({
    mutationFn: async (action: Omit<NonConformityImmediateAction, 'id' | 'created_at' | 'updated_at' | 'is_completed'>) => {
      const { data, error } = await supabase
        .from("non_conformity_immediate_actions")
        .insert({
          ...action,
          is_completed: false
        })
        .select()
        .single();

      if (error) {
        console.error("Error adding immediate action:", error);
        throw error;
      }

      // If this is the first action, update non-conformity stage to 2
      const { data: nonConformity, error: ncError } = await supabase
        .from("non_conformities")
        .select("current_stage")
        .eq("id", action.non_conformity_id)
        .single();

      if (ncError) {
        console.error("Error fetching non-conformity:", ncError);
      } else if (nonConformity.current_stage === 1) {
        await supabase
          .from("non_conformities")
          .update({ current_stage: 2 })
          .eq("id", action.non_conformity_id);
      }

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast({
        title: "Ação imediata adicionada",
        description: "A ação imediata foi adicionada com sucesso.",
      });
    }
  });

  // Complete immediate action
  const completeImmediateAction = useMutation({
    mutationFn: async ({ 
      id, 
      conclusion_description, 
      conclusion_date 
    }: { 
      id: string; 
      conclusion_description: string; 
      conclusion_date: string 
    }) => {
      const { data, error } = await supabase
        .from("non_conformity_immediate_actions")
        .update({
          conclusion_description,
          conclusion_date,
          is_completed: true
        })
        .eq("id", id)
        .select()
        .single();

      if (error) {
        console.error("Error completing immediate action:", error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast({
        title: "Ação imediata concluída",
        description: "A ação imediata foi marcada como concluída com sucesso.",
      });
    }
  });

  return {
    addImmediateAction,
    completeImmediateAction
  };
}
