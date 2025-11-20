
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { StandardType } from "@/types/indicator";

interface StandardSelectorProps {
  selectedStandards: StandardType[];
  onStandardsChange: (standards: StandardType[]) => void;
  disabled?: boolean;
}

export function StandardSelector({
  selectedStandards,
  onStandardsChange,
  disabled = false
}: StandardSelectorProps) {
  const standards = [
    { value: "ISO_9001" as StandardType, label: "ISO 9001 - Gestão da Qualidade" },
    { value: "ISO_14001" as StandardType, label: "ISO 14001 - Gestão Ambiental" },
    { value: "ISO_45001" as StandardType, label: "ISO 45001 - Saúde e Segurança Ocupacional" },
  ];

  const handleStandardChange = (standard: StandardType, checked: boolean) => {
    if (checked) {
      onStandardsChange([...selectedStandards, standard]);
    } else {
      onStandardsChange(selectedStandards.filter(s => s !== standard));
    }
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Normas Aplicáveis</Label>
      <div className="space-y-2">
        {standards.map((standard) => (
          <div key={standard.value} className="flex items-center space-x-2">
            <Checkbox
              id={standard.value}
              checked={selectedStandards.includes(standard.value)}
              onCheckedChange={(checked) => 
                handleStandardChange(standard.value, checked as boolean)
              }
              disabled={disabled}
            />
            <Label 
              htmlFor={standard.value} 
              className="text-sm font-normal cursor-pointer"
            >
              {standard.label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}
