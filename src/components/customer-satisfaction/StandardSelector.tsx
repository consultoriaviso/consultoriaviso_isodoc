
import React from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  SatisfactionStandard, 
  SATISFACTION_STANDARD_LABELS 
} from "@/types/multi-standard-satisfaction";

interface StandardSelectorProps {
  selectedStandards: SatisfactionStandard[];
  onChange: (standards: SatisfactionStandard[]) => void;
  disabled?: boolean;
}

export const StandardSelector: React.FC<StandardSelectorProps> = ({
  selectedStandards,
  onChange,
  disabled = false
}) => {
  const standards: SatisfactionStandard[] = ['ISO_9001', 'ISO_14001', 'ISO_45001'];

  const handleStandardToggle = (standard: SatisfactionStandard, checked: boolean) => {
    if (checked) {
      onChange([...selectedStandards, standard]);
    } else {
      onChange(selectedStandards.filter(s => s !== standard));
    }
  };

  const getStandardColor = (standard: SatisfactionStandard) => {
    switch (standard) {
      case 'ISO_9001': return 'bg-blue-100 text-blue-800';
      case 'ISO_14001': return 'bg-green-100 text-green-800';
      case 'ISO_45001': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Normas Aplicáveis *</Label>
      <div className="space-y-2">
        {standards.map((standard) => (
          <div key={standard} className="flex items-center space-x-3">
            <Checkbox
              id={standard}
              checked={selectedStandards.includes(standard)}
              onCheckedChange={(checked) => 
                handleStandardToggle(standard, checked as boolean)
              }
              disabled={disabled}
            />
            <label
              htmlFor={standard}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <Badge className={getStandardColor(standard)}>
                {standard.replace('_', ' ')}
              </Badge>
              <span className="text-sm">{SATISFACTION_STANDARD_LABELS[standard]}</span>
            </label>
          </div>
        ))}
      </div>
      {selectedStandards.length === 0 && (
        <p className="text-sm text-red-500">Selecione pelo menos uma norma</p>
      )}
    </div>
  );
};
