
import React from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useNonConformities } from "@/hooks/useNonConformities";
import { NonConformity, NonConformityCauseAnalysis } from "@/types/non-conformity";
import { CauseAnalysisForm } from "./cause-analysis/CauseAnalysisForm";
import { AnalysisList } from "./cause-analysis/AnalysisList";

interface CauseAnalysisTabProps {
  nonConformity: NonConformity | null;
  causeAnalysis: NonConformityCauseAnalysis[];
}

export const CauseAnalysisTab = ({ 
  nonConformity, 
  causeAnalysis 
}: CauseAnalysisTabProps) => {
  const { users, addCauseAnalysis, updateNonConformityStage } = useNonConformities();

  const handleSubmit = async (values: {
    analysis_method: string;
    analysis_description: string;
    corrective_action_responsible: string;
  }) => {
    if (!nonConformity) return;
    
    // First, save the analysis
    await addCauseAnalysis.mutateAsync({
      non_conformity_id: nonConformity.id,
      analysis_method: values.analysis_method,
      analysis_description: values.analysis_description,
    });
    
    // Then, update the stage to 4 and set the corrective action responsible
    await updateNonConformityStage.mutateAsync({
      id: nonConformity.id,
      current_stage: 4,
      responsibleField: "corrective_action_responsible",
      responsibleId: values.corrective_action_responsible,
    });
  };

  const analysisExists = causeAnalysis.length > 0;
  const canEditAnalysis = nonConformity?.current_stage === 3;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Análise da Causa</CardTitle>
          <CardDescription>
            Identifique e analise a causa raiz do problema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analysisExists ? (
            <AnalysisList causeAnalysis={causeAnalysis} />
          ) : canEditAnalysis ? (
            <CauseAnalysisForm 
              nonConformity={nonConformity} 
              users={users}
              onSubmit={handleSubmit}
            />
          ) : (
            <Alert>
              <AlertDescription>
                A análise de causa ainda não foi registrada ou você não tem permissão para editar.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
