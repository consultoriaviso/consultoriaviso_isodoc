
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useEffect } from "react";
import { Indicator, IndicatorFrequency, IndicatorDataSource, StandardType, IndicatorType } from "@/types/indicator";
import { StandardSelector } from "./StandardSelector";
import { CategorySelector } from "./CategorySelector";
import { UnitSelector } from "./UnitSelector";
import { IndicatorTypeSelector } from "./IndicatorTypeSelector";

interface IndicatorDialogProps {
  open: boolean;
  onClose: () => void;
  indicator: Indicator | null;
}

export const IndicatorDialog = ({ open, onClose, indicator }: IndicatorDialogProps) => {
  const [formData, setFormData] = useState<Partial<Indicator>>({
    name: "",
    description: "",
    process: "",
    target: 0,
    unit: "percentage",
    frequency: "monthly",
    dataSource: "manual",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split("T")[0],
    applicableStandards: ["ISO_9001"],
    indicatorType: "process",
    regulatoryRequirement: false,
  });

  useEffect(() => {
    if (indicator) {
      setFormData({
        ...indicator,
        startDate: new Date(indicator.startDate).toISOString().split("T")[0],
        endDate: new Date(indicator.endDate).toISOString().split("T")[0],
      });
    } else {
      setFormData({
        name: "",
        description: "",
        process: "",
        target: 0,
        unit: "percentage",
        frequency: "monthly",
        dataSource: "manual",
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split("T")[0],
        applicableStandards: ["ISO_9001"],
        indicatorType: "process",
        regulatoryRequirement: false,
      });
    }
  }, [indicator, open]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleStandardsChange = (standards: StandardType[]) => {
    setFormData((prev) => ({
      ...prev,
      applicableStandards: standards,
      // Reset category when standards change
      indicatorCategory: undefined,
    }));
  };

  const handleSubmit = () => {
    console.log("Salvando indicador:", formData);
    onClose();
  };

  const shouldShowEnvironmentalFields = formData.applicableStandards?.includes("ISO_14001");
  const shouldShowSafetyFields = formData.applicableStandards?.includes("ISO_45001");

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{indicator ? "Editar Indicador" : "Novo Indicador"}</DialogTitle>
          <DialogDescription>
            {indicator
              ? "Atualize as informações do indicador"
              : "Preencha os dados para criar um novo indicador"}
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <StandardSelector
            selectedStandards={formData.applicableStandards || []}
            onStandardsChange={handleStandardsChange}
          />

          <div className="grid grid-cols-1 gap-2">
            <Label htmlFor="name">Nome do Indicador</Label>
            <Input
              id="name"
              name="name"
              value={formData.name || ""}
              onChange={handleChange}
              placeholder="Ex: Taxa de Conformidade"
            />
          </div>

          <div className="grid grid-cols-1 gap-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description || ""}
              onChange={handleChange}
              placeholder="Descreva o objetivo deste indicador"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <CategorySelector
              selectedStandards={formData.applicableStandards || []}
              category={formData.indicatorCategory}
              onCategoryChange={(category) => handleSelectChange("indicatorCategory", category)}
            />

            <IndicatorTypeSelector
              indicatorType={formData.indicatorType || "process"}
              onTypeChange={(type) => handleSelectChange("indicatorType", type)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="process">Processo</Label>
              <Input
                id="process"
                name="process"
                value={formData.process || ""}
                onChange={handleChange}
                placeholder="Ex: Gestão da Qualidade"
              />
            </div>
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="target">Meta</Label>
              <Input
                id="target"
                name="target"
                type="number"
                value={formData.target?.toString() || "0"}
                onChange={handleChange}
                placeholder="Ex: 95"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <UnitSelector
              selectedStandards={formData.applicableStandards || []}
              unit={formData.unit || "percentage"}
              onUnitChange={(unit) => handleSelectChange("unit", unit)}
            />

            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="frequency">Frequência</Label>
              <Select
                value={formData.frequency || "monthly"}
                onValueChange={(value) => handleSelectChange("frequency", value)}
              >
                <SelectTrigger id="frequency">
                  <SelectValue placeholder="Selecione a frequência" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Diária</SelectItem>
                  <SelectItem value="weekly">Semanal</SelectItem>
                  <SelectItem value="monthly">Mensal</SelectItem>
                  <SelectItem value="quarterly">Trimestral</SelectItem>
                  <SelectItem value="yearly">Anual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="dataSource">Fonte de Dados</Label>
              <Select
                value={formData.dataSource || "manual"}
                onValueChange={(value) => handleSelectChange("dataSource", value)}
              >
                <SelectTrigger id="dataSource">
                  <SelectValue placeholder="Selecione a fonte" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="non-conformity">Não Conformidades</SelectItem>
                  <SelectItem value="audit">Auditorias</SelectItem>
                  <SelectItem value="document">Documentos</SelectItem>
                  <SelectItem value="manual">Entrada Manual</SelectItem>
                  <SelectItem value="sensor">Sensores</SelectItem>
                  <SelectItem value="system">Sistema</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="responsibleId">Responsável</Label>
              <Select
                value={formData.responsibleId || "user1"} 
                onValueChange={(value) => handleSelectChange("responsibleId", value)}
              >
                <SelectTrigger id="responsibleId">
                  <SelectValue placeholder="Selecione o responsável" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user1">João Silva</SelectItem>
                  <SelectItem value="user2">Maria Oliveira</SelectItem>
                  <SelectItem value="user3">Carlos Santos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Campos específicos para ISO 14001 */}
          {shouldShowEnvironmentalFields && (
            <div className="space-y-4 p-4 border rounded-lg bg-green-50">
              <h4 className="font-medium text-green-800">Campos Específicos - ISO 14001</h4>
              <div className="grid grid-cols-1 gap-2">
                <Label htmlFor="environmentalAspect">Aspecto Ambiental</Label>
                <Input
                  id="environmentalAspect"
                  name="environmentalAspect"
                  value={formData.environmentalAspect || ""}
                  onChange={handleChange}
                  placeholder="Ex: Consumo de energia, Geração de resíduos"
                />
              </div>
            </div>
          )}

          {/* Campos específicos para ISO 45001 */}
          {shouldShowSafetyFields && (
            <div className="space-y-4 p-4 border rounded-lg bg-orange-50">
              <h4 className="font-medium text-orange-800">Campos Específicos - ISO 45001</h4>
              <div className="grid grid-cols-1 gap-2">
                <Label htmlFor="safetyHazard">Perigo/Risco de SSO</Label>
                <Input
                  id="safetyHazard"
                  name="safetyHazard"
                  value={formData.safetyHazard || ""}
                  onChange={handleChange}
                  placeholder="Ex: Trabalho em altura, Produtos químicos"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="startDate">Data Inicial</Label>
              <Input
                id="startDate"
                name="startDate"
                type="date"
                value={formData.startDate || ""}
                onChange={handleChange}
              />
            </div>
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="endDate">Data Final</Label>
              <Input
                id="endDate"
                name="endDate"
                type="date"
                value={formData.endDate || ""}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <Label htmlFor="legalRequirementRef">Referência Legal (opcional)</Label>
            <Input
              id="legalRequirementRef"
              name="legalRequirementRef"
              value={formData.legalRequirementRef || ""}
              onChange={handleChange}
              placeholder="Ex: Lei 14.026/2020, NR-12"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="regulatoryRequirement"
              checked={formData.regulatoryRequirement || false}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, regulatoryRequirement: checked as boolean }))
              }
            />
            <Label htmlFor="regulatoryRequirement" className="text-sm font-normal">
              Este é um requisito regulatório/legal
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit}>
            {indicator ? "Atualizar" : "Criar"} Indicador
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
