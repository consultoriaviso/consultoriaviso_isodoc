
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { StandardSpecificFields } from "@/types/multi-standard";
import { ArrayFieldManager } from "./ArrayFieldManager";

interface ISO45001FieldsProps {
  values: StandardSpecificFields;
  onChange: (fields: StandardSpecificFields) => void;
  disabled?: boolean;
}

export function ISO45001Fields({ values, onChange, disabled = false }: ISO45001FieldsProps) {
  const updateField = (field: string, value: any) => {
    onChange({
      ...values,
      iso_45001: {
        ...values.iso_45001,
        [field]: value,
      },
    });
  };

  const iso45001Data = values.iso_45001 || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Campos Específicos - ISO 45001</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ArrayFieldManager
          label="Perigos Identificados"
          placeholder="Ex: Máquinas, Químicos, Ergonômicos"
          items={iso45001Data.perigos_identificados || []}
          onItemsChange={(items) => updateField('perigos_identificados', items)}
          disabled={disabled}
        />
        
        <ArrayFieldManager
          label="Pessoas Expostas"
          placeholder="Ex: Operadores, Visitantes, Terceirizados"
          items={iso45001Data.pessoas_expostas || []}
          onItemsChange={(items) => updateField('pessoas_expostas', items)}
          disabled={disabled}
        />
        
        <div className="flex items-center space-x-2">
          <Checkbox
            id="atividades_rotineiras"
            checked={iso45001Data.atividades_rotineiras || false}
            onCheckedChange={(checked) => updateField('atividades_rotineiras', checked)}
            disabled={disabled}
          />
          <Label htmlFor="atividades_rotineiras">Atividades Rotineiras</Label>
        </div>
        
        <ArrayFieldManager
          label="Requisitos Legais de SSO"
          placeholder="Ex: NRs, Convenções da OIT"
          items={iso45001Data.requisitos_sso || []}
          onItemsChange={(items) => updateField('requisitos_sso', items)}
          disabled={disabled}
        />
        
        <div>
          <Label htmlFor="fatores_humanos">Fatores Humanos e Organizacionais</Label>
          <Textarea
            id="fatores_humanos"
            placeholder="Descreva fatores humanos e organizacionais relevantes"
            value={iso45001Data.fatores_humanos || ''}
            onChange={(e) => updateField('fatores_humanos', e.target.value)}
            disabled={disabled}
          />
        </div>
        
        <div>
          <Label htmlFor="exposicao">Nível de Exposição (1-5)</Label>
          <Input
            id="exposicao"
            type="number"
            min="1"
            max="5"
            value={iso45001Data.exposicao || ''}
            onChange={(e) => updateField('exposicao', parseInt(e.target.value))}
            disabled={disabled}
          />
        </div>
      </CardContent>
    </Card>
  );
}
