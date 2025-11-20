
import React from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ISOStandard, STANDARD_LABELS } from "@/types/maintenance";

interface MultiStandardSelectorProps {
  selectedStandards: ISOStandard[];
  onChange: (standards: ISOStandard[]) => void;
  disabled?: boolean;
}

export const MultiStandardSelector: React.FC<MultiStandardSelectorProps> = ({
  selectedStandards,
  onChange,
  disabled = false
}) => {
  const standards: ISOStandard[] = ['ISO_9001', 'ISO_14001', 'ISO_45001'];

  const handleStandardToggle = (standard: ISOStandard, checked: boolean) => {
    if (checked) {
      onChange([...selectedStandards, standard]);
    } else {
      onChange(selectedStandards.filter(s => s !== standard));
    }
  };

  const getStandardColor = (standard: ISOStandard) => {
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
              <span className="text-sm">{STANDARD_LABELS[standard]}</span>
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
