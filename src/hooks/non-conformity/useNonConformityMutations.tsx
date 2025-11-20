
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NonConformity } from "@/types/non-conformity";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { createNonConformityNotification } from "@/services/notifications";
import { useAuth } from "@/providers/AuthProvider";

export function useNonConformityMutations() {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const clientId = (session as any)?.client_id as string | undefined;

  // Create non-conformity
  const createNonConformity = useMutation({
    mutationFn: async (nonConformity: Omit<NonConformity, 'id' | 'created_at' | 'updated_at'>) => {
      console.log("Creating non-conformity with data:", nonConformity);
      
      // Create the database object with correct field mappings
      // Build followers list (creator + selected responsibles)
      const followersSet = new Set<string>();
      if (nonConformity.created_by) followersSet.add(nonConformity.created_by);
      if (nonConformity.identification_responsible) followersSet.add(nonConformity.identification_responsible);
      if (nonConformity.immediate_action_responsible && nonConformity.immediate_action_responsible !== 'none') followersSet.add(nonConformity.immediate_action_responsible);
      if (nonConformity.cause_analysis_responsible && nonConformity.cause_analysis_responsible !== 'none') followersSet.add(nonConformity.cause_analysis_responsible);
      if (nonConformity.corrective_action_responsible && nonConformity.corrective_action_responsible !== 'none') followersSet.add(nonConformity.corrective_action_responsible);
      if (nonConformity.effectiveness_evaluation_responsible && nonConformity.effectiveness_evaluation_responsible !== 'none') followersSet.add(nonConformity.effectiveness_evaluation_responsible);
      const followersArr = Array.from(followersSet);

      const dbNonConformity = {
        code: nonConformity.code,
        title: nonConformity.title,
        description: nonConformity.description,
        status: nonConformity.status,
        type: nonConformity.type,
        area: nonConformity.area,
        origin_id: nonConformity.origin_id,
        origin: nonConformity.origin_name || "Não especificada", // Adicionado para garantir que o campo origin não fique nulo
        origin_details: nonConformity.origin_name || null,
        registration_date: nonConformity.emission_date,
        occurrence_date: nonConformity.occurrence_date,
        due_date: nonConformity.due_date,
        current_stage: nonConformity.current_stage,
        created_by: nonConformity.created_by,
        assigned_to: nonConformity.identification_responsible ? [nonConformity.identification_responsible] : [],
        responsible_for_analysis: [],
        followers: followersArr,
        immediate_action_responsible: nonConformity.immediate_action_responsible === "none" ? null : nonConformity.immediate_action_responsible,
        cause_analysis_responsible: nonConformity.cause_analysis_responsible || null,
        corrective_action_responsible: nonConformity.corrective_action_responsible || null,
        effectiveness_evaluation_responsible: nonConformity.effectiveness_evaluation_responsible || null,
        client_id: clientId
      };
      
      console.log("Mapped DB object:", dbNonConformity);

      const { data, error } = await supabase
        .from("non_conformities")
        .insert(dbNonConformity)
        .select()
        .single();

      if (error) {
        console.error("Error creating non-conformity:", error);
        throw error;
      }

      // Notify responsible person for identification
      if (nonConformity.identification_responsible) {
        await createNonConformityNotification(
          nonConformity.identification_responsible,
          data.id,
          nonConformity.code,
          "Você foi designado como responsável pela identificação desta não conformidade.",
          "identification_assignment"
        );
      }
      
      // Notify immediate action responsible if already assigned
      if (nonConformity.immediate_action_responsible && nonConformity.immediate_action_responsible !== "none") {
        await createNonConformityNotification(
          nonConformity.immediate_action_responsible,
          data.id,
          nonConformity.code,
          "Você foi designado como responsável pela ação imediata desta não conformidade.",
          "immediate_action_assignment"
        );
        await (supabase as any).functions.invoke('send-notification-email', {
          body: {
            subject: `Ação Imediata - ${nonConformity.code}`,
            body: `Você foi designado para a Ação Imediata da não conformidade ${nonConformity.code}.`,
            userId: nonConformity.immediate_action_responsible,
            nonConformityId: data.id,
            nonConformityCode: nonConformity.code,
            isResponsible: true,
            notificationType: 'immediate_action_assignment',
            tab: 'immediate-action'
          }
        });
      }

      // Notify cause analysis responsible if assigned
      if (nonConformity.cause_analysis_responsible && nonConformity.cause_analysis_responsible !== "none") {
        await createNonConformityNotification(
          nonConformity.cause_analysis_responsible,
          data.id,
          nonConformity.code,
          "Você foi designado como responsável pela análise de causa desta não conformidade.",
          "cause_analysis_assignment"
        );
        await (supabase as any).functions.invoke('send-notification-email', {
          body: {
            subject: `Análise de Causa - ${nonConformity.code}`,
            body: `Você foi designado para a Análise de Causa da não conformidade ${nonConformity.code}.`,
            userId: nonConformity.cause_analysis_responsible,
            nonConformityId: data.id,
            nonConformityCode: nonConformity.code,
            isResponsible: true,
            notificationType: 'cause_analysis_assignment',
            tab: 'cause-analysis'
          }
        });
      }

      // Notify corrective action responsible if assigned
      if (nonConformity.corrective_action_responsible && nonConformity.corrective_action_responsible !== "none") {
        await createNonConformityNotification(
          nonConformity.corrective_action_responsible,
          data.id,
          nonConformity.code,
          "Você foi designado como responsável pela ação corretiva desta não conformidade.",
          "corrective_action_assignment"
        );
        await (supabase as any).functions.invoke('send-notification-email', {
          body: {
            subject: `Ação Corretiva - ${nonConformity.code}`,
            body: `Você foi designado para a Ação Corretiva da não conformidade ${nonConformity.code}.`,
            userId: nonConformity.corrective_action_responsible,
            nonConformityId: data.id,
            nonConformityCode: nonConformity.code,
            isResponsible: true,
            notificationType: 'corrective_action_assignment',
            tab: 'corrective-action'
          }
        });
      }

      // Notify effectiveness evaluation responsible if assigned
      if (nonConformity.effectiveness_evaluation_responsible && nonConformity.effectiveness_evaluation_responsible !== "none") {
        await createNonConformityNotification(
          nonConformity.effectiveness_evaluation_responsible,
          data.id,
          nonConformity.code,
          "Você foi designado como responsável pela avaliação de eficácia desta não conformidade.",
          "effectiveness_evaluation_assignment"
        );
        await (supabase as any).functions.invoke('send-notification-email', {
          body: {
            subject: `Avaliação de Eficácia - ${nonConformity.code}`,
            body: `Você foi designado para a Avaliação de Eficácia da não conformidade ${nonConformity.code}.`,
            userId: nonConformity.effectiveness_evaluation_responsible,
            nonConformityId: data.id,
            nonConformityCode: nonConformity.code,
            isResponsible: true,
            notificationType: 'effectiveness_evaluation_assignment',
            tab: 'effectiveness'
          }
        });
      }

      // Followers notifications (summary)
      for (const followerId of followersArr) {
        try {
          await createNonConformityNotification(
            followerId,
            data.id,
            nonConformity.code,
            `Resumo: você acompanha a não conformidade ${nonConformity.code}.`,
            'non_conformity'
          );
        } catch (e) {
          console.warn('Failed to create follower notification', e);
        }
      }

      // Followers summary email (CC): send to creator with CC to others
      try {
        const ccUserIds = followersArr.filter((id) => id !== nonConformity.created_by);
        await (supabase as any).functions.invoke('send-notification-email', {
          body: {
            subject: `Resumo da Não Conformidade - ${nonConformity.code}`,
            body: `Título: ${nonConformity.title}\nEtapas designadas: Imediata=${nonConformity.immediate_action_responsible || 'n/d'}, Causa=${nonConformity.cause_analysis_responsible || 'n/d'}, Corretiva=${nonConformity.corrective_action_responsible || 'n/d'}, Eficácia=${nonConformity.effectiveness_evaluation_responsible || 'n/d'}`,
            userId: nonConformity.created_by,
            nonConformityId: data.id,
            nonConformityCode: nonConformity.code,
            isResponsible: false,
            notificationType: 'non_conformity_followers_summary',
            ccUserIds
          }
        });
      } catch (e) {
        console.warn('Failed to send followers summary email', e);
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast.success("Não conformidade criada com sucesso.");
    },
    onError: (error) => {
      console.error("Mutation error:", error);
      toast.error("Erro ao criar não conformidade. Verifique o console para mais detalhes.");
    }
  });

  // Update non-conformity stage
  const updateNonConformityStage = useMutation({
    mutationFn: async ({ 
      id, 
      current_stage, 
      responsibleField, 
      responsibleId 
    }: { 
      id: string; 
      current_stage: number; 
      responsibleField: string; 
      responsibleId: string;
    }) => {
      console.log(`Updating non-conformity stage: ID=${id}, stage=${current_stage}, ${responsibleField}=${responsibleId}`);
      
      // Build the update object
      const updateData: Record<string, any> = {
        current_stage,
        [responsibleField]: responsibleId
      };

      const { data, error } = await supabase
        .from("non_conformities")
        .update(updateData)
        .eq("id", id)
        .eq("client_id", clientId)
        .select()
        .single();

      if (error) {
        console.error("Error updating non-conformity stage:", error);
        throw error;
      }

      // Create a notification for the responsible user
      let notificationType = "";
      let notificationMessage = "";

      switch (current_stage) {
        case 2:
          notificationType = "immediate_action_assignment";
          notificationMessage = "Você foi designado como responsável pela ação imediata desta não conformidade.";
          break;
        case 3:
          notificationType = "cause_analysis_assignment";
          notificationMessage = "Você foi designado como responsável pela análise de causa desta não conformidade.";
          break;
        case 4:
          notificationType = "corrective_action_assignment";
          notificationMessage = "Você foi designado como responsável pela ação corretiva desta não conformidade.";
          break;
        case 5:
          notificationType = "effectiveness_evaluation_assignment";
          notificationMessage = "Você foi designado como responsável pela avaliação de eficácia desta não conformidade.";
          break;
      }

      if (notificationType && responsibleId) {
        try {
          await createNonConformityNotification(
            responsibleId,
            id,
            data.code,
            notificationMessage,
            notificationType
          );
          console.log(`Notification created for ${responsibleId} with type ${notificationType}`);
        } catch (notifyError) {
          console.error("Error creating notification:", notifyError);
          // Don't throw this error, we don't want to fail the entire operation
        }
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast.success("Etapa da não conformidade atualizada com sucesso.");
    },
    onError: (error) => {
      console.error("Error updating non-conformity stage:", error);
      toast.error("Erro ao atualizar etapa da não conformidade.");
    }
  });

  // Add origin
  const addOrigin = useMutation({
    mutationFn: async ({ name, description }: { name: string; description?: string }) => {
      const { data, error } = await (supabase as any).functions.invoke('nc-add-origin', {
        body: { name, description, client_id: clientId }
      });

      if (error) {
        console.error("Error adding origin via function:", error);
        throw error;
      }

      return data?.origin;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformityOrigins"] });
      toast.success("Origem adicionada com sucesso.");
    },
    onError: (error) => {
      console.error("Error adding origin:", error);
    }
  });

  // Add type
  const addType = useMutation({
    mutationFn: async ({ name }: { name: string }) => {
      const { data, error } = await (supabase as any).functions.invoke('nc-add-type', {
        body: { name, client_id: clientId }
      });
      if (error) {
        throw error;
      }
      return data?.type;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformityTypes"] });
    },
    onError: (error) => {
      toast.error("Erro ao adicionar tipo.");
      console.error("Error adding type:", error);
    }
  });

  // Cancel non-conformity
  const cancelNonConformity = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("non_conformities")
        .update({
          status: "Cancelada"
        })
        .eq("id", id)
        .eq("client_id", clientId)
        .select()
        .single();

      if (error) {
        console.error("Error cancelling non-conformity:", error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast.success("Não conformidade cancelada com sucesso.");
    },
    onError: (error) => {
      console.error("Error cancelling non-conformity:", error);
      toast.error("Erro ao cancelar não conformidade.");
    }
  });

  // Delete non-conformity
  const deleteNonConformity = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("non_conformities")
        .delete()
        .eq("id", id)
        .eq("client_id", clientId);

      if (error) {
        console.error("Error deleting non-conformity:", error);
        throw error;
      }

      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nonConformities"] });
      toast.success("Não conformidade excluída com sucesso.");
    },
    onError: (error) => {
      console.error("Error deleting non-conformity:", error);
      toast.error("Erro ao excluir não conformidade.");
    }
  });

  return {
    createNonConformity,
    updateNonConformityStage,
    addOrigin,
    addType,
    cancelNonConformity,
    deleteNonConformity
  };
}
