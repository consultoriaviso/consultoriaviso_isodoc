
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IndicatorType } from "@/types/indicator";

interface IndicatorTypeSelectorProps {
  indicatorType: IndicatorType;
  onTypeChange: (type: IndicatorType) => void;
  disabled?: boolean;
}

export function IndicatorTypeSelector({
  indicatorType,
  onTypeChange,
  disabled = false
}: IndicatorTypeSelectorProps) {
  const types = [
    { value: "process" as IndicatorType, label: "Processo", description: "Mede a eficácia dos processos" },
    { value: "outcome" as IndicatorType, label: "Resultado", description: "Mede os resultados alcançados" },
    { value: "leading" as IndicatorType, label: "Proativo", description: "Indicador preditivo/preventivo" },
    { value: "lagging" as IndicatorType, label: "Reativo", description: "Indicador de resultado/histórico" },
  ];

  return (
    <div className="space-y-2">
      <Label htmlFor="indicatorType">Tipo de Indicador</Label>
      <Select value={indicatorType} onValueChange={onTypeChange} disabled={disabled}>
        <SelectTrigger id="indicatorType">
          <SelectValue placeholder="Selecione o tipo" />
        </SelectTrigger>
        <SelectContent>
          {types.map((type) => (
            <SelectItem key={type.value} value={type.value}>
              <div>
                <div className="font-medium">{type.label}</div>
                <div className="text-xs text-muted-foreground">{type.description}</div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
