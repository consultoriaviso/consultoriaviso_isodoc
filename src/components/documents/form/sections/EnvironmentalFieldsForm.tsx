
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Leaf } from "lucide-react";
import { EnvironmentalFields } from "@/types/multi-standard-documents";

interface EnvironmentalFieldsFormProps {
  fields: EnvironmentalFields;
  onChange: (fields: EnvironmentalFields) => void;
}

export const EnvironmentalFieldsForm: React.FC<EnvironmentalFieldsFormProps> = ({
  fields,
  onChange
}) => {
  const handleFieldChange = (key: keyof EnvironmentalFields, value: any) => {
    onChange({
      ...fields,
      [key]: value
    });
  };

  return (
    <Card className="border-green-200">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-2">
          <Leaf className="h-4 w-4 text-green-600" />
          <h4 className="font-medium text-green-800">Campos Ambientais (ISO 14001)</h4>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Aspecto Ambiental */}
        <div className="space-y-2">
          <Label htmlFor="environmental-aspect">Aspecto Ambiental</Label>
          <Textarea
            id="environmental-aspect"
            value={fields.environmental_aspect || ''}
            onChange={(e) => handleFieldChange('environmental_aspect', e.target.value)}
            placeholder="Descreva o aspecto ambiental relacionado ao documento"
            rows={3}
          />
        </div>

        {/* Impacto Ambiental */}
        <div className="space-y-2">
          <Label htmlFor="environmental-impact">Impacto Ambiental</Label>
          <Textarea
            id="environmental-impact"
            value={fields.environmental_impact || ''}
            onChange={(e) => handleFieldChange('environmental_impact', e.target.value)}
            placeholder="Descreva o impacto ambiental identificado"
            rows={3}
          />
        </div>

        {/* Situação de Emergência */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="emergency-situation"
            checked={fields.emergency_situation || false}
            onCheckedChange={(checked) => handleFieldChange('emergency_situation', checked)}
          />
          <Label htmlFor="emergency-situation">Situação de Emergência</Label>
        </div>

        {/* Requisito Legal */}
        <div className="space-y-2">
          <Label htmlFor="legal-requirement">Requisito Legal</Label>
          <Input
            id="legal-requirement"
            value={fields.legal_requirement || ''}
            onChange={(e) => handleFieldChange('legal_requirement', e.target.value)}
            placeholder="Referência do requisito legal aplicável"
          />
        </div>

        {/* Frequência de Monitoramento */}
        <div className="space-y-2">
          <Label htmlFor="monitoring-frequency">Frequência de Monitoramento</Label>
          <Input
            id="monitoring-frequency"
            value={fields.monitoring_frequency || ''}
            onChange={(e) => handleFieldChange('monitoring_frequency', e.target.value)}
            placeholder="Ex: Mensal, Trimestral, Anual"
          />
        </div>

        {/* Condições Ambientais */}
        <div className="space-y-2">
          <Label htmlFor="environmental-conditions">Condições Ambientais</Label>
          <Textarea
            id="environmental-conditions"
            value={fields.environmental_conditions || ''}
            onChange={(e) => handleFieldChange('environmental_conditions', e.target.value)}
            placeholder="Descreva as condições ambientais relevantes"
            rows={2}
          />
        </div>

        {/* Geração de Resíduos */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="waste-generation"
            checked={fields.waste_generation || false}
            onCheckedChange={(checked) => handleFieldChange('waste_generation', checked)}
          />
          <Label htmlFor="waste-generation">Gera Resíduos</Label>
        </div>

        {/* Consumo de Recursos */}
        <div className="space-y-2">
          <Label htmlFor="resource-consumption">Consumo de Recursos</Label>
          <Input
            id="resource-consumption"
            value={fields.resource_consumption || ''}
            onChange={(e) => handleFieldChange('resource_consumption', e.target.value)}
            placeholder="Descreva os recursos consumidos"
          />
        </div>
      </CardContent>
    </Card>
  );
};
