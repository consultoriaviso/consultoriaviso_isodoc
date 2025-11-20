
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SwotAnalysis } from "@/types/swot-analysis";
import { SwotStats } from "./SwotStats";
import { SwotAnalysesList } from "./SwotAnalysesList";
import { SwotAnalysisDialog } from "./SwotAnalysisDialog";
import { Plus, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface SwotAnalysisDashboardProps {
  // In a real app, we'd fetch these from an API
  analyses: SwotAnalysis[];
  onAddAnalysis: (analysis: SwotAnalysis) => void;
  onEditAnalysis: (analysis: SwotAnalysis) => void;
  onDeleteAnalysis: (analysisId: string) => void;
}

export function SwotAnalysisDashboard({
  analyses,
  onAddAnalysis,
  onEditAnalysis,
  onDeleteAnalysis
}: SwotAnalysisDashboardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const navigate = useNavigate();

  const handleSaveNewAnalysis = (analysisData: Partial<SwotAnalysis>) => {
    const now = new Date().toISOString();
    const newAnalysis: SwotAnalysis = {
      id: `swot-${Date.now()}`,
      title: analysisData.title || "",
      department: analysisData.department || "",
      scope: analysisData.scope || "",
      date: now,
      participantIds: [],
      strengths: analysisData.strengths || [],
      weaknesses: analysisData.weaknesses || [],
      opportunities: analysisData.opportunities || [],
      threats: analysisData.threats || [],
      conclusion: analysisData.conclusion || "",
      status: "inProgress",
      createdAt: now,
      updatedAt: now,
    };
    
    onAddAnalysis(newAnalysis);
    toast.success("Análise SWOT criada com sucesso!");
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <Button 
          variant="ghost" 
          className="w-fit flex items-center text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors" 
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar ao Dashboard
        </Button>
        
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Análise SWOT
          </h2>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova Análise SWOT
          </Button>
        </div>
      </div>
      
      <SwotStats analyses={analyses} />
      
      <div className="mt-8">
        <SwotAnalysesList 
          analyses={analyses}
          onEdit={onEditAnalysis}
          onDelete={onDeleteAnalysis}
        />
      </div>
      
      <SwotAnalysisDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={handleSaveNewAnalysis}
      />
    </div>
  );
}
