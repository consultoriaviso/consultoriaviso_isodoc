
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NonConformityCorrectiveAction } from "@/types/non-conformity";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AddCorrectiveActionParams {
  non_conformity_id: string;
  department_id?: string;
  department_name: string;
  action_description: string;
  responsible_id: string;
  deadline: string;
  status?: string;
  resources?: string;
  evidence?: string;
}

interface CompleteCorrectiveActionParams {
  id: string;
  action_description?: string;
  department_id?: string;
  department_name?: string;
  responsible_id?: string;
  deadline?: string;
  conclusion_description?: string;
  conclusion_date?: string;
  is_completed?: boolean;
  status?: string;
  resources?: string;
  evidence?: string;
}

export function useCorrectiveActionMutations() {
  const queryClient = useQueryClient();

  // Add corrective action
  const addCorrectiveAction = useMutation({
    mutationFn: async (action: AddCorrectiveActionParams) => {
      const { data, error } = await supabase
        .from("non_conformity_corrective_actions")
        .insert({
          ...action,
          is_completed: action.status === "Concluída",
          status: action.status || "Planejada",
          resources: action.resources,
          evidence: action.evidence
        })
        .select()
        .single();

      if (error) {
        console.error("Error adding corrective action:", error);
        throw error;
      }

      // If this is the first action, update non-conformity stage to 4
      const { data: nonConformity, error: ncError } = await supabase
        .from("non_conformities")
        .select("current_stage")
        .eq("id", action.non_conformity_id)
        .single();

      if (ncError) {
        console.error("Error fetching non-conformity:", ncError);
      } else if (nonConformity.current_stage === 3) {
        await supabase
          .from("non_conformities")
          .update({ current_stage: 4 })
          .eq("id", action.non_conformity_id);
      }

      // Send notification to the responsible user
      try {
        const nonConformityResponse = await supabase
          .from("non_conformities")
          .select("code")
          .eq("id", action.non_conformity_id)
          .single();
        
        if (nonConformityResponse.data) {
          const nonConformityCode = nonConformityResponse.data.code;
          
          const notificationPayload = {
            to: action.responsible_id, // This should be the email in a real implementation
            subject: `Ação Corretiva Atribuída - ${nonConformityCode}`,
            body: `Você foi designado como responsável pela ação corretiva da não conformidade ${nonConformityCode}`,
            userId: action.responsible_id,
            nonConformityId: action.non_conformity_id,
            nonConformityCode: nonConformityCode,
            isResponsible: true,
            notificationType: 'corrective_action_assignment',
            tab: 'corrective-action'
          };
          
          const notificationResponse = await fetch('/api/send-notification-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.SUPABASE_KEY}`
            },
            body: JSON.stringify(notificationPayload)
          });
          
          if (!notificationResponse.ok) {
            console.error('Failed to send notification');
          }
        }
      } catch (notifyError) {
        console.error("Error sending notification:", notifyError);
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast.success("Ação corretiva adicionada com sucesso");
    },
    onError: (error) => {
      console.error("Error in addCorrectiveAction mutation:", error);
      toast.error("Erro ao adicionar ação corretiva");
    }
  });

  // Complete/Update corrective action
  const completeCorrectiveAction = useMutation({
    mutationFn: async (params: CompleteCorrectiveActionParams) => {
      const { data, error } = await supabase
        .from("non_conformity_corrective_actions")
        .update({
          action_description: params.action_description,
          department_id: params.department_id,
          department_name: params.department_name,
          responsible_id: params.responsible_id,
          deadline: params.deadline,
          conclusion_description: params.conclusion_description,
          conclusion_date: params.conclusion_date,
          is_completed: params.is_completed,
          status: params.status,
          resources: params.resources,
          evidence: params.evidence
        })
        .eq("id", params.id)
        .select()
        .single();

      if (error) {
        console.error("Error updating corrective action:", error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast.success("Ação corretiva atualizada com sucesso");
    },
    onError: (error) => {
      console.error("Error in completeCorrectiveAction mutation:", error);
      toast.error("Erro ao atualizar ação corretiva");
    }
  });

  // Delete corrective action
  const deleteCorrectiveAction = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("non_conformity_corrective_actions")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Error deleting corrective action:", error);
        throw error;
      }

      return { id };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast.success("Ação corretiva excluída com sucesso");
    },
    onError: (error) => {
      console.error("Error in deleteCorrectiveAction mutation:", error);
      toast.error("Erro ao excluir ação corretiva");
    }
  });

  return {
    addCorrectiveAction,
    completeCorrectiveAction,
    deleteCorrectiveAction
  };
}
