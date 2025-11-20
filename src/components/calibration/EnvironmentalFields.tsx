
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Leaf } from "lucide-react";
import { EnvironmentalEquipmentFields } from "@/types/calibration";

interface EnvironmentalFieldsProps {
  fields: EnvironmentalEquipmentFields;
  onChange: (fields: EnvironmentalEquipmentFields) => void;
}

export const EnvironmentalFields: React.FC<EnvironmentalFieldsProps> = ({
  fields,
  onChange
}) => {
  const handleFieldChange = (key: keyof EnvironmentalEquipmentFields, value: string) => {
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
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="environmental-aspect">Aspecto Ambiental Monitorado</Label>
            <Input
              id="environmental-aspect"
              value={fields.environmental_aspect_monitored || ''}
              onChange={(e) => handleFieldChange('environmental_aspect_monitored', e.target.value)}
              placeholder="Ex: Emissões atmosféricas"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="environmental-parameter">Parâmetro Ambiental</Label>
            <Input
              id="environmental-parameter"
              value={fields.environmental_parameter || ''}
              onChange={(e) => handleFieldChange('environmental_parameter', e.target.value)}
              placeholder="Ex: SO2, NOx, pH, DBO"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="related-license">Licença Relacionada</Label>
            <Input
              id="related-license"
              value={fields.related_license || ''}
              onChange={(e) => handleFieldChange('related_license', e.target.value)}
              placeholder="Ex: LO 123/2023"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="legal-limit">Limite Legal Monitorado</Label>
            <Input
              id="legal-limit"
              value={fields.legal_limit_monitored || ''}
              onChange={(e) => handleFieldChange('legal_limit_monitored', e.target.value)}
              placeholder="Ex: 100 mg/L"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="monitoring-point">Ponto de Monitoramento</Label>
          <Input
            id="monitoring-point"
            value={fields.monitoring_point || ''}
            onChange={(e) => handleFieldChange('monitoring_point', e.target.value)}
            placeholder="Ex: Chaminé 01, Efluente final"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="analysis-method">Método de Análise</Label>
          <Textarea
            id="analysis-method"
            value={fields.analysis_method || ''}
            onChange={(e) => handleFieldChange('analysis_method', e.target.value)}
            placeholder="Ex: NBR 12621, USEPA Method 8260"
            rows={2}
          />
        </div>
      </CardContent>
    </Card>
  );
};
