
import React from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ISOStandard } from "@/types/multi-standard-documents";

interface StandardSelectorProps {
  selectedStandards: ISOStandard[];
  onStandardChange: (standards: ISOStandard[]) => void;
}

const STANDARDS_OPTIONS = [
  { value: 'ISO_9001' as ISOStandard, label: 'ISO 9001 - Qualidade', color: 'bg-blue-100 text-blue-800' },
  { value: 'ISO_14001' as ISOStandard, label: 'ISO 14001 - Ambiental', color: 'bg-green-100 text-green-800' },
  { value: 'ISO_45001' as ISOStandard, label: 'ISO 45001 - SSO', color: 'bg-orange-100 text-orange-800' }
];

export const StandardSelector: React.FC<StandardSelectorProps> = ({
  selectedStandards,
  onStandardChange
}) => {
  const handleStandardToggle = (standard: ISOStandard, checked: boolean) => {
    if (checked) {
      onStandardChange([...selectedStandards, standard]);
    } else {
      onStandardChange(selectedStandards.filter(s => s !== standard));
    }
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Normas Aplicáveis *</Label>
      <div className="space-y-2">
        {STANDARDS_OPTIONS.map((option) => (
          <div key={option.value} className="flex items-center space-x-3">
            <Checkbox
              id={option.value}
              checked={selectedStandards.includes(option.value)}
              onCheckedChange={(checked) => 
                handleStandardToggle(option.value, checked as boolean)
              }
            />
            <label
              htmlFor={option.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${option.color}`}>
                {option.value.replace('_', ' ')}
              </span>
              <span className="text-sm">{option.label.split(' - ')[1]}</span>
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
