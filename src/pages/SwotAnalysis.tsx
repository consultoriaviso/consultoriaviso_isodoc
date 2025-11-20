
import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { SwotAnalysisDashboard } from "@/components/swot-analysis/SwotAnalysisDashboard";
import { SwotAnalysis } from "@/types/swot-analysis";
import { toast } from "sonner";

 

export function SwotAnalysisPage() {
  const [analyses, setAnalyses] = useState<SwotAnalysis[]>([]);

  const handleAddAnalysis = (analysis: SwotAnalysis) => {
    setAnalyses([...analyses, analysis]);
  };

  const handleEditAnalysis = (updatedAnalysis: SwotAnalysis) => {
    setAnalyses(analyses.map(a => 
      a.id === updatedAnalysis.id ? updatedAnalysis : a
    ));
    toast.success("Análise SWOT atualizada com sucesso!");
  };

  const handleDeleteAnalysis = (analysisId: string) => {
    setAnalyses(analyses.filter(a => a.id !== analysisId));
    toast.success("Análise SWOT excluída com sucesso!");
  };

  return (
    <PageLayout 
      title="Análise SWOT" 
      description="Identifique forças, fraquezas, oportunidades e ameaças da organização"
      backUrl="/dashboard"
    >
      <div className="bg-gradient-to-b from-blue-50 to-purple-50 rounded-lg p-6 shadow-sm">
        <SwotAnalysisDashboard
          analyses={analyses}
          onAddAnalysis={handleAddAnalysis}
          onEditAnalysis={handleEditAnalysis}
          onDeleteAnalysis={handleDeleteAnalysis}
        />
      </div>
    </PageLayout>
  );
}
