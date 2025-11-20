
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { SafetyEquipmentFields } from "@/types/calibration";

interface SafetyFieldsProps {
  fields: SafetyEquipmentFields;
  onChange: (fields: SafetyEquipmentFields) => void;
}

export const SafetyFields: React.FC<SafetyFieldsProps> = ({
  fields,
  onChange
}) => {
  const handleFieldChange = (key: keyof SafetyEquipmentFields, value: string) => {
    onChange({
      ...fields,
      [key]: value
    });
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
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="hazard-monitored">Perigo Monitorado</Label>
            <Input
              id="hazard-monitored"
              value={fields.hazard_monitored || ''}
              onChange={(e) => handleFieldChange('hazard_monitored', e.target.value)}
              placeholder="Ex: Ruído, Agentes químicos"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="applicable-nr">NR Aplicável</Label>
            <Input
              id="applicable-nr"
              value={fields.applicable_nr || ''}
              onChange={(e) => handleFieldChange('applicable_nr', e.target.value)}
              placeholder="Ex: NR-15, NR-17, NR-32"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="tolerance-limit">Limite de Tolerância</Label>
            <Input
              id="tolerance-limit"
              value={fields.tolerance_limit || ''}
              onChange={(e) => handleFieldChange('tolerance_limit', e.target.value)}
              placeholder="Ex: 85 dB(A), 500 lux"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="exposed-function">Função Exposta</Label>
            <Input
              id="exposed-function"
              value={fields.exposed_function || ''}
              onChange={(e) => handleFieldChange('exposed_function', e.target.value)}
              placeholder="Ex: Operador de máquina"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="monitoring-area">Área de Monitoramento</Label>
          <Input
            id="monitoring-area"
            value={fields.monitoring_area || ''}
            onChange={(e) => handleFieldChange('monitoring_area', e.target.value)}
            placeholder="Ex: Setor de produção, Escritório"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="exposure-type">Tipo de Exposição</Label>
          <Textarea
            id="exposure-type"
            value={fields.exposure_type || ''}
            onChange={(e) => handleFieldChange('exposure_type', e.target.value)}
            placeholder="Ex: Contínua, Intermitente, Eventual"
            rows={2}
          />
        </div>
      </CardContent>
    </Card>
  );
};
