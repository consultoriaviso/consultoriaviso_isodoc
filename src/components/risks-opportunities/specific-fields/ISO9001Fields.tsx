
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { StandardSpecificFields } from "@/types/multi-standard";
import { ArrayFieldManager } from "./ArrayFieldManager";

interface ISO9001FieldsProps {
  values: StandardSpecificFields;
  onChange: (fields: StandardSpecificFields) => void;
  disabled?: boolean;
}

export function ISO9001Fields({ values, onChange, disabled = false }: ISO9001FieldsProps) {
  const updateField = (field: string, value: any) => {
    onChange({
      ...values,
      iso_9001: {
        ...values.iso_9001,
        [field]: value,
      },
    });
  };

  const iso9001Data = values.iso_9001 || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Campos Específicos - ISO 9001</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="contexto_organizacional">Contexto Organizacional</Label>
          <Textarea
            id="contexto_organizacional"
            placeholder="Descreva o contexto organizacional relacionado"
            value={iso9001Data.contexto_organizacional || ''}
            onChange={(e) => updateField('contexto_organizacional', e.target.value)}
            disabled={disabled}
          />
        </div>
        
        <ArrayFieldManager
          label="Partes Interessadas"
          placeholder="Ex: Clientes, Fornecedores, Reguladores"
          items={iso9001Data.partes_interessadas || []}
          onItemsChange={(items) => updateField('partes_interessadas', items)}
          disabled={disabled}
        />
        
        <ArrayFieldManager
          label="Processos Afetados"
          placeholder="Ex: Vendas, Produção, Entrega"
          items={iso9001Data.processos_afetados || []}
          onItemsChange={(items) => updateField('processos_afetados', items)}
          disabled={disabled}
        />
        
        <div>
          <Label htmlFor="impacto_conformidade">Impacto na Conformidade</Label>
          <Textarea
            id="impacto_conformidade"
            placeholder="Descreva o impacto na conformidade do produto/serviço"
            value={iso9001Data.impacto_conformidade || ''}
            onChange={(e) => updateField('impacto_conformidade', e.target.value)}
            disabled={disabled}
          />
        </div>
      </CardContent>
    </Card>
  );
}
