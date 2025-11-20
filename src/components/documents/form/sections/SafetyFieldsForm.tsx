
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield } from "lucide-react";
import { SafetyFields } from "@/types/multi-standard-documents";

interface SafetyFieldsFormProps {
  fields: SafetyFields;
  onChange: (fields: SafetyFields) => void;
}

export const SafetyFieldsForm: React.FC<SafetyFieldsFormProps> = ({
  fields,
  onChange
}) => {
  const handleFieldChange = (key: keyof SafetyFields, value: any) => {
    onChange({
      ...fields,
      [key]: value
    });
  };

  const handleArrayFieldChange = (key: keyof SafetyFields, value: string) => {
    const arrayValue = value.split(',').map(item => item.trim()).filter(item => item.length > 0);
    handleFieldChange(key, arrayValue);
  };

  return (
    <Card className="border-orange-200">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-2">
          <Shield className="h-4 w-4 text-orange-600" />
          <h4 className="font-medium text-orange-800">Campos de Segurança (ISO 45001)</h4>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Perigo Relacionado */}
        <div className="space-y-2">
          <Label htmlFor="hazard-related">Perigo Relacionado</Label>
          <Textarea
            id="hazard-related"
            value={fields.hazard_related || ''}
            onChange={(e) => handleFieldChange('hazard_related', e.target.value)}
            placeholder="Descreva o perigo relacionado ao documento"
            rows={3}
          />
        </div>

        {/* Nível de Risco */}
        <div className="space-y-2">
          <Label htmlFor="risk-level">Nível de Risco</Label>
          <Select
            value={fields.risk_level || ''}
            onValueChange={(value) => handleFieldChange('risk_level', value as 'low' | 'medium' | 'high' | 'critical')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o nível" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Baixo</SelectItem>
              <SelectItem value="medium">Médio</SelectItem>
              <SelectItem value="high">Alto</SelectItem>
              <SelectItem value="critical">Crítico</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Medidas de Segurança */}
        <div className="space-y-2">
          <Label htmlFor="safety-measures">Medidas de Segurança</Label>
          <Textarea
            id="safety-measures"
            value={Array.isArray(fields.safety_measures) ? fields.safety_measures.join(', ') : ''}
            onChange={(e) => handleArrayFieldChange('safety_measures', e.target.value)}
            placeholder="Digite as medidas separadas por vírgula"
            rows={2}
          />
          <span className="text-xs text-gray-500">Separe múltiplas medidas com vírgula</span>
        </div>

        {/* EPIs Necessários */}
        <div className="space-y-2">
          <Label htmlFor="ppe-required">EPIs Necessários</Label>
          <Input
            id="ppe-required"
            value={Array.isArray(fields.ppe_required) ? fields.ppe_required.join(', ') : ''}
            onChange={(e) => handleArrayFieldChange('ppe_required', e.target.value)}
            placeholder="Ex: Capacete, Luvas, Óculos de proteção"
          />
          <span className="text-xs text-gray-500">Separe múltiplos EPIs com vírgula</span>
        </div>

        {/* NRs Aplicáveis */}
        <div className="space-y-2">
          <Label htmlFor="nr-applicable">NRs Aplicáveis</Label>
          <Input
            id="nr-applicable"
            value={Array.isArray(fields.nr_applicable) ? fields.nr_applicable.join(', ') : ''}
            onChange={(e) => handleArrayFieldChange('nr_applicable', e.target.value)}
            placeholder="Ex: NR-6, NR-10, NR-35"
          />
          <span className="text-xs text-gray-500">Separe múltiplas NRs com vírgula</span>
        </div>

        {/* Procedimentos de Emergência */}
        <div className="space-y-2">
          <Label htmlFor="emergency-procedures">Procedimentos de Emergência</Label>
          <Textarea
            id="emergency-procedures"
            value={fields.emergency_procedures || ''}
            onChange={(e) => handleFieldChange('emergency_procedures', e.target.value)}
            placeholder="Descreva os procedimentos de emergência aplicáveis"
            rows={2}
          />
        </div>

        {/* Requisitos de Treinamento */}
        <div className="space-y-2">
          <Label htmlFor="training-requirements">Requisitos de Treinamento</Label>
          <Textarea
            id="training-requirements"
            value={Array.isArray(fields.training_requirements) ? fields.training_requirements.join(', ') : ''}
            onChange={(e) => handleArrayFieldChange('training_requirements', e.target.value)}
            placeholder="Digite os treinamentos separados por vírgula"
            rows={2}
          />
          <span className="text-xs text-gray-500">Separe múltiplos treinamentos com vírgula</span>
        </div>

        {/* Certificação Obrigatória */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="certification-required"
            checked={fields.certification_required || false}
            onCheckedChange={(checked) => handleFieldChange('certification_required', checked)}
          />
          <Label htmlFor="certification-required">Certificação Obrigatória</Label>
        </div>
      </CardContent>
    </Card>
  );
};
