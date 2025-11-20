
import { useState } from "react";
import { Brain, Trash, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ImprovementOpportunity, Priority } from "@/types/management-review";
import { Spinner } from "./Spinner";
import { useHuggingFaceAI } from "@/hooks/useHuggingFaceAI";

interface ImprovementsTableProps {
  improvements: ImprovementOpportunity[];
  onChange: (improvements: ImprovementOpportunity[]) => void;
  contextData?: {
    internalIssues: string;
    externalIssues: string;
    customerFeedback: string;
    productConformity: string;
  };
}

export function ImprovementsTable({ 
  improvements, 
  onChange,
  contextData
}: ImprovementsTableProps) {
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("Medium");
  const { summarizeText, isLoading } = useHuggingFaceAI();

  const handleAddImprovement = () => {
    if (!newDescription.trim()) return;
    
    const newImprovement: ImprovementOpportunity = {
      id: `imp-${Date.now()}`,
      description: newDescription,
      priority: newPriority,
      aiSuggested: false
    };
    
    onChange([...improvements, newImprovement]);
    setNewDescription("");
    setNewPriority("Medium");
  };

  const handleRemoveImprovement = (id?: string) => {
    if (!id) return;
    onChange(improvements.filter(imp => imp.id !== id));
  };

  const handleUpdatePriority = (id: string | undefined, priority: Priority) => {
    if (!id) return;
    onChange(
      improvements.map(imp => 
        imp.id === id ? { ...imp, priority } : imp
      )
    );
  };

  const handleGenerateAIImprovement = async () => {
    if (!contextData) return;
    
    const allText = [
      contextData.internalIssues,
      contextData.externalIssues,
      contextData.customerFeedback,
      contextData.productConformity
    ].filter(Boolean).join(" ");
    
    if (!allText.trim()) {
      alert("Preencha os campos de contexto para gerar uma sugestão");
      return;
    }
    
    try {
      const prompt = `Com base nas seguintes informações de uma análise crítica da qualidade, 
        sugira uma oportunidade de melhoria objetiva e prática. Responda apenas com a sugestão, 
        sem introduções ou explicações: ${allText}`;
      
      const suggestion = await summarizeText(prompt);
      
      if (suggestion && suggestion !== "Erro ao processar com IA") {
        const newImprovement: ImprovementOpportunity = {
          id: `imp-ai-${Date.now()}`,
          description: `Sugestão IA: ${suggestion}`,
          priority: "Medium",
          aiSuggested: true
        };
        
        onChange([...improvements, newImprovement]);
      }
    } catch (error) {
      console.error("Error generating AI improvement:", error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Oportunidades de Melhoria</h3>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleGenerateAIImprovement}
          disabled={isLoading || !contextData}
          title="Gerar sugestão com IA"
        >
          {isLoading ? <Spinner className="h-4 w-4" /> : <Brain className="h-4 w-4" />}
          <span className="ml-2">Gerar Sugestão</span>
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[60%]">Descrição</TableHead>
            <TableHead className="w-[20%]">Prioridade</TableHead>
            <TableHead className="w-[10%]">IA</TableHead>
            <TableHead className="w-[10%]">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {improvements.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                Nenhuma oportunidade de melhoria registrada
              </TableCell>
            </TableRow>
          ) : (
            improvements.map((improvement, index) => (
              <TableRow key={improvement.id || index}>
                <TableCell>{improvement.description}</TableCell>
                <TableCell>
                  <Select 
                    value={improvement.priority} 
                    onValueChange={(value) => handleUpdatePriority(improvement.id, value as Priority)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Prioridade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">Alta</SelectItem>
                      <SelectItem value="Medium">Média</SelectItem>
                      <SelectItem value="Low">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox checked={improvement.aiSuggested} disabled />
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => handleRemoveImprovement(improvement.id)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <div className="flex items-end gap-2 mt-4">
        <div className="flex-1">
          <Input
            placeholder="Descrição da oportunidade de melhoria"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
          />
        </div>
        <div className="w-32">
          <Select value={newPriority} onValueChange={(value) => setNewPriority(value as Priority)}>
            <SelectTrigger>
              <SelectValue placeholder="Prioridade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="High">Alta</SelectItem>
              <SelectItem value="Medium">Média</SelectItem>
              <SelectItem value="Low">Baixa</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="button" onClick={handleAddImprovement} disabled={!newDescription.trim()}>
          <Plus className="h-4 w-4 mr-2" />
          Adicionar
        </Button>
      </div>
    </div>
  );
}
