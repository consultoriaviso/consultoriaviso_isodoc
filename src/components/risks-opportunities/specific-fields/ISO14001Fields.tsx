
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { StandardSpecificFields } from "@/types/multi-standard";
import { ArrayFieldManager } from "./ArrayFieldManager";

interface ISO14001FieldsProps {
  values: StandardSpecificFields;
  onChange: (fields: StandardSpecificFields) => void;
  disabled?: boolean;
}

export function ISO14001Fields({ values, onChange, disabled = false }: ISO14001FieldsProps) {
  const updateField = (field: string, value: any) => {
    onChange({
      ...values,
      iso_14001: {
        ...values.iso_14001,
        [field]: value,
      },
    });
  };

  const iso14001Data = values.iso_14001 || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Campos Específicos - ISO 14001</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ArrayFieldManager
          label="Aspectos Ambientais"
          placeholder="Ex: Emissões, Resíduos, Consumo de energia"
          items={iso14001Data.aspectos_ambientais || []}
          onItemsChange={(items) => updateField('aspectos_ambientais', items)}
          disabled={disabled}
        />
        
        <div>
          <Label htmlFor="condicoes_anormais">Condições Anormais/Emergenciais</Label>
          <Textarea
            id="condicoes_anormais"
            placeholder="Descreva condições anormais ou de emergência"
            value={iso14001Data.condicoes_anormais || ''}
            onChange={(e) => updateField('condicoes_anormais', e.target.value)}
            disabled={disabled}
          />
        </div>
        
        <ArrayFieldManager
          label="Requisitos Legais"
          placeholder="Ex: Licenças ambientais, Resoluções CONAMA"
          items={iso14001Data.requisitos_legais || []}
          onItemsChange={(items) => updateField('requisitos_legais', items)}
          disabled={disabled}
        />
        
        <div>
          <Label htmlFor="significancia_ambiental">Significância Ambiental (1-5)</Label>
          <Input
            id="significancia_ambiental"
            type="number"
            min="1"
            max="5"
            value={iso14001Data.significancia_ambiental || ''}
            onChange={(e) => updateField('significancia_ambiental', parseInt(e.target.value))}
            disabled={disabled}
          />
        </div>
        
        <div>
          <Label htmlFor="ciclo_vida">Considerações do Ciclo de Vida</Label>
          <Textarea
            id="ciclo_vida"
            placeholder="Considerações sobre o ciclo de vida do produto/serviço"
            value={iso14001Data.ciclo_vida || ''}
            onChange={(e) => updateField('ciclo_vida', e.target.value)}
            disabled={disabled}
          />
        </div>
      </CardContent>
    </Card>
  );
}
