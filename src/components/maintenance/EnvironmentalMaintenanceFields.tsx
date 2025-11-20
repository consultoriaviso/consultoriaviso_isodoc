
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Leaf } from "lucide-react";
import { EnvironmentalMaintenanceFields } from "@/types/maintenance";

interface EnvironmentalMaintenanceFieldsProps {
  fields: EnvironmentalMaintenanceFields;
  onChange: (fields: EnvironmentalMaintenanceFields) => void;
}

export const EnvironmentalMaintenanceFieldsComponent: React.FC<EnvironmentalMaintenanceFieldsProps> = ({
  fields,
  onChange
}) => {
  const handleFieldChange = (key: keyof EnvironmentalMaintenanceFields, value: string) => {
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
            <Label htmlFor="environmental-aspect">Aspecto Ambiental</Label>
            <Input
              id="environmental-aspect"
              value={fields.environmental_aspect || ''}
              onChange={(e) => handleFieldChange('environmental_aspect', e.target.value)}
              placeholder="Ex: Emissões atmosféricas"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="potential-impact">Impacto Potencial</Label>
            <Input
              id="potential-impact"
              value={fields.potential_impact || ''}
              onChange={(e) => handleFieldChange('potential_impact', e.target.value)}
              placeholder="Ex: Contaminação do ar"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="affected-license">Licença Afetada</Label>
            <Input
              id="affected-license"
              value={fields.affected_license || ''}
              onChange={(e) => handleFieldChange('affected_license', e.target.value)}
              placeholder="Ex: LO 123/2023"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="legal-requirement">Requisito Legal</Label>
            <Input
              id="legal-requirement"
              value={fields.legal_requirement || ''}
              onChange={(e) => handleFieldChange('legal_requirement', e.target.value)}
              placeholder="Ex: CONAMA 382/2006"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="waste-generated">Resíduos Gerados</Label>
          <Textarea
            id="waste-generated"
            value={fields.waste_generated || ''}
            onChange={(e) => handleFieldChange('waste_generated', e.target.value)}
            placeholder="Descreva os resíduos gerados durante a manutenção"
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contingency-measures">Medidas de Contingência</Label>
          <Textarea
            id="contingency-measures"
            value={fields.contingency_measures || ''}
            onChange={(e) => handleFieldChange('contingency_measures', e.target.value)}
            placeholder="Medidas em caso de emergência ambiental durante manutenção"
            rows={2}
          />
        </div>
      </CardContent>
    </Card>
  );
};
