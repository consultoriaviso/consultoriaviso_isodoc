
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IndicatorUnit, StandardType } from "@/types/indicator";

interface UnitSelectorProps {
  selectedStandards: StandardType[];
  unit: IndicatorUnit;
  onUnitChange: (unit: IndicatorUnit) => void;
  disabled?: boolean;
}

export function UnitSelector({
  selectedStandards,
  unit,
  onUnitChange,
  disabled = false
}: UnitSelectorProps) {
  const units = {
    common: [
      { value: "percentage" as IndicatorUnit, label: "Percentual (%)" },
      { value: "quantity" as IndicatorUnit, label: "Quantidade" },
      { value: "time" as IndicatorUnit, label: "Tempo" },
      { value: "currency" as IndicatorUnit, label: "Valor (R$)" },
    ],
    ISO_14001: [
      { value: "kwh" as IndicatorUnit, label: "kWh (Energia)" },
      { value: "m3" as IndicatorUnit, label: "m³ (Volume)" },
      { value: "kg" as IndicatorUnit, label: "kg (Massa)" },
      { value: "kg_co2" as IndicatorUnit, label: "kg CO₂ (Emissões)" },
      { value: "liters" as IndicatorUnit, label: "Litros" },
      { value: "tons" as IndicatorUnit, label: "Toneladas" },
    ],
    ISO_45001: [
      { value: "ltifr" as IndicatorUnit, label: "LTIFR" },
      { value: "trifr" as IndicatorUnit, label: "TRIFR" },
      { value: "hours_without_accidents" as IndicatorUnit, label: "Horas sem Acidentes" },
      { value: "training_hours" as IndicatorUnit, label: "Horas de Treinamento" },
      { value: "incidents_per_month" as IndicatorUnit, label: "Incidentes/Mês" },
    ],
  };

  const getAvailableUnits = () => {
    let availableUnits = [...units.common];
    
    if (selectedStandards.includes("ISO_14001")) {
      availableUnits = [...availableUnits, ...units.ISO_14001];
    }
    
    if (selectedStandards.includes("ISO_45001")) {
      availableUnits = [...availableUnits, ...units.ISO_45001];
    }
    
    return availableUnits;
  };

  const availableUnits = getAvailableUnits();

  return (
    <div className="space-y-2">
      <Label htmlFor="unit">Unidade de Medida</Label>
      <Select value={unit} onValueChange={onUnitChange} disabled={disabled}>
        <SelectTrigger id="unit">
          <SelectValue placeholder="Selecione a unidade" />
        </SelectTrigger>
        <SelectContent>
          {availableUnits.map((unitOption) => (
            <SelectItem key={unitOption.value} value={unitOption.value}>
              {unitOption.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
