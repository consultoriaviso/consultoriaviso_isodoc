
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SwotAnalysis, SwotFactor, SwotFactorType } from "@/types/swot-analysis";
import { SwotMatrix } from "./SwotMatrix";
import { SwotFactorForm } from "./SwotFactorForm";

interface SwotAnalysisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis?: SwotAnalysis;
  onSave: (analysis: Partial<SwotAnalysis>) => void;
}

export function SwotAnalysisDialog({
  open,
  onOpenChange,
  analysis,
  onSave,
}: SwotAnalysisDialogProps) {
  const [title, setTitle] = useState(analysis?.title || "");
  const [department, setDepartment] = useState(analysis?.department || "");
  const [scope, setScope] = useState(analysis?.scope || "");
  const [conclusion, setConclusion] = useState(analysis?.conclusion || "");
  const [strengths, setStrengths] = useState<SwotFactor[]>(analysis?.strengths || []);
  const [weaknesses, setWeaknesses] = useState<SwotFactor[]>(analysis?.weaknesses || []);
  const [opportunities, setOpportunities] = useState<SwotFactor[]>(analysis?.opportunities || []);
  const [threats, setThreats] = useState<SwotFactor[]>(analysis?.threats || []);
  const [activeTab, setActiveTab] = useState("details");
  const [editingFactor, setEditingFactor] = useState<SwotFactor | null>(null);
  const [editingFactorType, setEditingFactorType] = useState<SwotFactorType | null>(null);
  const [showFactorForm, setShowFactorForm] = useState(false);

  const handleSave = () => {
    onSave({
      title,
      department,
      scope,
      conclusion,
      strengths,
      weaknesses,
      opportunities,
      threats,
    });
    onOpenChange(false);
  };

  const handleAddFactor = (type: SwotFactorType) => {
    setEditingFactorType(type);
    setEditingFactor(null);
    setShowFactorForm(true);
  };

  const handleEditFactor = (factor: SwotFactor) => {
    setEditingFactorType(factor.type);
    setEditingFactor(factor);
    setShowFactorForm(true);
  };

  const handleDeleteFactor = (factor: SwotFactor) => {
    switch (factor.type) {
      case 'strength':
        setStrengths(strengths.filter(s => s.id !== factor.id));
        break;
      case 'weakness':
        setWeaknesses(weaknesses.filter(w => w.id !== factor.id));
        break;
      case 'opportunity':
        setOpportunities(opportunities.filter(o => o.id !== factor.id));
        break;
      case 'threat':
        setThreats(threats.filter(t => t.id !== factor.id));
        break;
    }
  };

  const handleSaveFactor = (values: any) => {
    const now = new Date().toISOString();
    const newFactor: SwotFactor = {
      ...values,
      id: editingFactor?.id || `factor-${Date.now()}`,
      createdAt: editingFactor?.createdAt || now,
      updatedAt: now,
      type: editingFactorType as SwotFactorType,
    };

    if (editingFactor) {
      // Update existing factor
      switch (editingFactorType) {
        case 'strength':
          setStrengths(strengths.map(s => s.id === editingFactor.id ? newFactor : s));
          break;
        case 'weakness':
          setWeaknesses(weaknesses.map(w => w.id === editingFactor.id ? newFactor : w));
          break;
        case 'opportunity':
          setOpportunities(opportunities.map(o => o.id === editingFactor.id ? newFactor : o));
          break;
        case 'threat':
          setThreats(threats.map(t => t.id === editingFactor.id ? newFactor : t));
          break;
      }
    } else {
      // Add new factor
      switch (editingFactorType) {
        case 'strength':
          setStrengths([...strengths, newFactor]);
          break;
        case 'weakness':
          setWeaknesses([...weaknesses, newFactor]);
          break;
        case 'opportunity':
          setOpportunities([...opportunities, newFactor]);
          break;
        case 'threat':
          setThreats([...threats, newFactor]);
          break;
      }
    }

    setShowFactorForm(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px]">
        <DialogHeader>
          <DialogTitle>{analysis ? "Editar Análise SWOT" : "Nova Análise SWOT"}</DialogTitle>
          <DialogDescription>
            Preencha os detalhes da análise SWOT e adicione fatores nas quatro categorias.
          </DialogDescription>
        </DialogHeader>

        {showFactorForm ? (
          <SwotFactorForm
            initialValues={editingFactor || undefined}
            onSubmit={handleSaveFactor}
            onCancel={() => setShowFactorForm(false)}
          />
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="details">Detalhes</TabsTrigger>
              <TabsTrigger value="matrix">Matriz SWOT</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Título da análise SWOT"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="department">Departamento</Label>
                  <Input
                    id="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Departamento relacionado (opcional)"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="scope">Escopo</Label>
                <Textarea
                  id="scope"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  placeholder="Descreva o escopo desta análise SWOT"
                  rows={3}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="conclusion">Conclusão</Label>
                <Textarea
                  id="conclusion"
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  placeholder="Conclusões e recomendações com base na análise"
                  rows={5}
                />
              </div>
            </TabsContent>
            
            <TabsContent value="matrix" className="py-4">
              <SwotMatrix
                strengths={strengths}
                weaknesses={weaknesses}
                opportunities={opportunities}
                threats={threats}
                onAddFactor={handleAddFactor}
                onEditFactor={handleEditFactor}
                onDeleteFactor={handleDeleteFactor}
              />
            </TabsContent>
          </Tabs>
        )}

        {!showFactorForm && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={!title || !scope}>
              Salvar
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
