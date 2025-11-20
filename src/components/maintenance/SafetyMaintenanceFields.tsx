
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { SafetyMaintenanceFields } from "@/types/maintenance";

interface SafetyMaintenanceFieldsProps {
  fields: SafetyMaintenanceFields;
  onChange: (fields: SafetyMaintenanceFields) => void;
}

export const SafetyMaintenanceFieldsComponent: React.FC<SafetyMaintenanceFieldsProps> = ({
  fields,
  onChange
}) => {
  const handleFieldChange = (key: keyof SafetyMaintenanceFields, value: string | string[] | boolean) => {
    onChange({
      ...fields,
      [key]: value
    });
  };

  const handlePpeChange = (ppe: string, checked: boolean) => {
    const currentPpe = fields.required_ppe || [];
    if (checked) {
      handleFieldChange('required_ppe', [...currentPpe, ppe]);
    } else {
      handleFieldChange('required_ppe', currentPpe.filter(p => p !== ppe));
    }
  };

  const commonPpe = [
    "Capacete",
    "Óculos de proteção",
    "Luvas",
    "Botas de segurança",
    "Protetor auricular",
    "Máscara respiratória",
    "Cinto de segurança",
    "Roupa anti-chama"
  ];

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
            <Label htmlFor="related-hazard">Perigo Relacionado</Label>
            <Input
              id="related-hazard"
              value={fields.related_hazard || ''}
              onChange={(e) => handleFieldChange('related_hazard', e.target.value)}
              placeholder="Ex: Trabalho em altura"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maintenance-risk">Risco da Manutenção</Label>
            <Input
              id="maintenance-risk"
              value={fields.maintenance_risk || ''}
              onChange={(e) => handleFieldChange('maintenance_risk', e.target.value)}
              placeholder="Ex: Queda, choque elétrico"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="applicable-nr">NR Aplicável</Label>
            <Input
              id="applicable-nr"
              value={fields.applicable_nr || ''}
              onChange={(e) => handleFieldChange('applicable_nr', e.target.value)}
              placeholder="Ex: NR-35, NR-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="safety-procedure">Procedimento de Segurança</Label>
            <Input
              id="safety-procedure"
              value={fields.safety_procedure || ''}
              onChange={(e) => handleFieldChange('safety_procedure', e.target.value)}
              placeholder="Ex: PTS-001"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="work-permit"
              checked={fields.work_permit_required || false}
              onCheckedChange={(checked) => handleFieldChange('work_permit_required', checked as boolean)}
            />
            <Label htmlFor="work-permit">Permissão de Trabalho Obrigatória</Label>
          </div>
        </div>

        <div className="space-y-2">
          <Label>EPIs Obrigatórios</Label>
          <div className="grid grid-cols-2 gap-2">
            {commonPpe.map((ppe) => (
              <div key={ppe} className="flex items-center space-x-2">
                <Checkbox
                  id={`ppe-${ppe}`}
                  checked={(fields.required_ppe || []).includes(ppe)}
                  onCheckedChange={(checked) => handlePpeChange(ppe, checked as boolean)}
                />
                <Label htmlFor={`ppe-${ppe}`} className="text-sm">{ppe}</Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
