
import React from "react";
import { NonConformityCauseAnalysis } from "@/types/non-conformity";

interface AnalysisListProps {
  causeAnalysis: NonConformityCauseAnalysis[];
}

export const AnalysisList = ({ causeAnalysis }: AnalysisListProps) => {
  return (
    <div className="space-y-4">
      {causeAnalysis.map((analysis) => (
        <div key={analysis.id} className="border rounded-lg p-4">
          <div className="mb-2">
            <h4 className="font-medium">Método de Análise</h4>
            <p>{analysis.analysis_method}</p>
          </div>
          <div>
            <h4 className="font-medium">Descrição da Análise</h4>
            <p>{analysis.analysis_description}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
