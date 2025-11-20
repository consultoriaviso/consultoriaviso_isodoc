import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { RiskOpportunity, RiskOpportunityType, RiskOpportunityPriority, RiskOpportunityStatus } from "@/types/risk-opportunity";
import { MultiStandardRiskOpportunity, ISOStandard, SystemType, StandardSpecificFields } from "@/types/multi-standard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { StandardSelector } from "./StandardSelector";
import { CategorySelector } from "./CategorySelector";
import { SpecificFieldsForm } from "./SpecificFieldsForm";

interface RiskOpportunityDialogProps {
  trigger?: React.ReactNode;
  riskOpportunity?: RiskOpportunity;
  onSave?: () => void;
}

export function RiskOpportunityDialog({ trigger, riskOpportunity, onSave }: RiskOpportunityDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedStandards, setSelectedStandards] = useState<ISOStandard[]>(['ISO_9001']);
  const [systemType, setSystemType] = useState<SystemType>('specific');
  const [formData, setFormData] = useState({
    type: 'risco' as RiskOpportunityType,
    description: '',
    context: '',
    priority: 'media' as RiskOpportunityPriority,
    probability: 1,
    impact: 1,
    responsible_id: '',
    proposed_action: '',
    deadline: '',
    status: 'aberto' as RiskOpportunityStatus,
  });

  const [categories, setCategories] = useState({
    category_iso_9001: '',
    category_iso_14001: '',
    category_iso_45001: '',
  });

  const [specificFields, setSpecificFields] = useState<StandardSpecificFields>({});

  useEffect(() => {
    if (riskOpportunity) {
      const multiStandardRO = riskOpportunity as MultiStandardRiskOpportunity;
      setFormData({
        type: riskOpportunity.type,
        description: riskOpportunity.description,
        context: riskOpportunity.context || '',
        priority: riskOpportunity.priority,
        probability: riskOpportunity.probability,
        impact: riskOpportunity.impact,
        responsible_id: riskOpportunity.responsible_id,
        proposed_action: riskOpportunity.proposed_action || '',
        deadline: riskOpportunity.deadline ? new Date(riskOpportunity.deadline).toISOString().split('T')[0] : '',
        status: riskOpportunity.status,
      });

      if (multiStandardRO.applicable_standards) {
        setSelectedStandards(multiStandardRO.applicable_standards);
      }
      if (multiStandardRO.system_type) {
        setSystemType(multiStandardRO.system_type);
      }

      setCategories({
        category_iso_9001: multiStandardRO.category_iso_9001 || '',
        category_iso_14001: multiStandardRO.category_iso_14001 || '',
        category_iso_45001: multiStandardRO.category_iso_45001 || '',
      });

      if (multiStandardRO.specific_fields) {
        setSpecificFields(multiStandardRO.specific_fields);
      }
    }
  }, [riskOpportunity]);

  const handleSave = async () => {
    try {
      setLoading(true);

      const riskOpportunityData = {
        ...formData,
        deadline: formData.deadline || null,
        applicable_standards: selectedStandards,
        system_type: systemType,
        ...categories,
        specific_fields: JSON.stringify(specificFields),
      };

      if (riskOpportunity) {
        const { error } = await supabase
          .from('risks_opportunities')
          .update(riskOpportunityData)
          .eq('id', riskOpportunity.id);

        if (error) throw error;
        toast.success('Risco/Oportunidade atualizado com sucesso!');
      } else {
        const { error } = await supabase
          .from('risks_opportunities')
          .insert([riskOpportunityData]);

        if (error) throw error;
        toast.success('Risco/Oportunidade criado com sucesso!');
      }

      setOpen(false);
      onSave?.();
    } catch (error) {
      console.error('Error saving risk/opportunity:', error);
      toast.error('Erro ao salvar risco/oportunidade');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCategoryChange = (field: string, value: string) => {
    setCategories(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Risco/Oportunidade
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {riskOpportunity ? 'Editar' : 'Novo'} Risco/Oportunidade
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <StandardSelector
            selectedStandards={selectedStandards}
            systemType={systemType}
            onStandardsChange={setSelectedStandards}
            onSystemTypeChange={setSystemType}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Tipo</Label>
              <Select value={formData.type} onValueChange={(value: RiskOpportunityType) => handleFieldChange('type', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="risco">Risco</SelectItem>
                  <SelectItem value="oportunidade">Oportunidade</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="priority">Prioridade</Label>
              <Select value={formData.priority} onValueChange={(value: RiskOpportunityPriority) => handleFieldChange('priority', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="baixa">Baixa</SelectItem>
                  <SelectItem value="media">Média</SelectItem>
                  <SelectItem value="alta">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Descreva o risco ou oportunidade identificado"
              required
            />
          </div>

          <div>
            <Label htmlFor="context">Contexto</Label>
            <Textarea
              id="context"
              value={formData.context}
              onChange={(e) => handleFieldChange('context', e.target.value)}
              placeholder="Contexto e circunstâncias relacionadas"
            />
          </div>

          <CategorySelector
            standards={selectedStandards}
            values={categories}
            onChange={handleCategoryChange}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="probability">Probabilidade (1-5)</Label>
              <Input
                id="probability"
                type="number"
                min="1"
                max="5"
                value={formData.probability}
                onChange={(e) => handleFieldChange('probability', parseInt(e.target.value))}
                required
              />
            </div>

            <div>
              <Label htmlFor="impact">Impacto (1-5)</Label>
              <Input
                id="impact"
                type="number"
                min="1"
                max="5"
                value={formData.impact}
                onChange={(e) => handleFieldChange('impact', parseInt(e.target.value))}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="responsible_id">Responsável</Label>
            <Input
              id="responsible_id"
              value={formData.responsible_id}
              onChange={(e) => handleFieldChange('responsible_id', e.target.value)}
              placeholder="ID do responsável"
              required
            />
          </div>

          <div>
            <Label htmlFor="proposed_action">Ação Proposta</Label>
            <Textarea
              id="proposed_action"
              value={formData.proposed_action}
              onChange={(e) => handleFieldChange('proposed_action', e.target.value)}
              placeholder="Ações propostas para tratar o risco ou aproveitar a oportunidade"
            />
          </div>

          <div>
            <Label htmlFor="deadline">Prazo</Label>
            <Input
              id="deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => handleFieldChange('deadline', e.target.value)}
            />
          </div>

          <SpecificFieldsForm
            standards={selectedStandards}
            values={specificFields}
            onChange={setSpecificFields}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
