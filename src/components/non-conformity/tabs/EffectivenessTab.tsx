
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useNonConformities } from "@/hooks/useNonConformities";
import { NonConformity, NonConformityEffectiveness } from "@/types/non-conformity";
import { EffectivenessForm } from "./effectiveness/EffectivenessForm";
import { EffectivenessDisplay } from "./effectiveness/EffectivenessDisplay";
import { EmptyEffectiveness } from "./effectiveness/EmptyEffectiveness";

interface EffectivenessTabProps {
  nonConformity: NonConformity | null;
  effectiveness: NonConformityEffectiveness[];
}

export const EffectivenessTab = ({ 
  nonConformity, 
  effectiveness 
}: EffectivenessTabProps) => {
  const { users, addEffectivenessEvaluation } = useNonConformities();
  
  const handleSubmit = async (values: {
    evaluation_description: string;
    responsible_id: string;
    conclusion_date: Date;
    is_effective: boolean;
  }) => {
    if (!nonConformity) return;
    
    await addEffectivenessEvaluation.mutateAsync({
      non_conformity_id: nonConformity.id,
      evaluation_description: values.evaluation_description,
      responsible_id: values.responsible_id || users?.[0]?.id || "",
      conclusion_date: values.conclusion_date.toISOString(),
      is_effective: values.is_effective,
    });
  };

  const isUserResponsible = () => {
    // In a real implementation, this would check against the authenticated user
    // For now, assuming first user in the list is the current user
    const currentUserId = users?.[0]?.id || "";
    return nonConformity?.effectiveness_evaluation_responsible === currentUserId;
  };

  // Check if there's already an evaluation
  const hasEvaluation = effectiveness.length > 0;
  const existingEvaluation = effectiveness[0]; // Get the first one if it exists

  return (
    <Card>
      <CardContent className="pt-6 space-y-6">
        {/* Show form when no evaluation exists, user is on stage 5 and is responsible */}
        {!hasEvaluation && nonConformity?.current_stage === 5 && isUserResponsible() && (
          <EffectivenessForm 
            nonConformity={nonConformity} 
            users={users}
            onSubmit={handleSubmit}
          />
        )}
        
        {/* Display existing evaluation */}
        {hasEvaluation && (
          <EffectivenessDisplay 
            effectiveness={existingEvaluation} 
            users={users}
            isNonConformityClosed={nonConformity?.status === "Encerrada"}
          />
        )}
        
        {/* If not on stage 5 yet */}
        {nonConformity?.current_stage !== 5 && !hasEvaluation && (
          <EmptyEffectiveness />
        )}
      </CardContent>
    </Card>
  );
};
