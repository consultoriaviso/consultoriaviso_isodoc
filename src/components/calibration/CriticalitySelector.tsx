
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ISOStandard, CriticalityByStandard, CriticalityLevel, STANDARD_LABELS, CRITICALITY_LABELS } from "@/types/calibration";

interface CriticalitySelectorProps {
  applicableStandards: ISOStandard[];
  criticality: CriticalityByStandard;
  onChange: (criticality: CriticalityByStandard) => void;
}

export const CriticalitySelector: React.FC<CriticalitySelectorProps> = ({
  applicableStandards,
  criticality,
  onChange
}) => {
  const handleCriticalityChange = (standard: ISOStandard, value: CriticalityLevel) => {
    onChange({
      ...criticality,
      [standard]: value
    });
  };

  const getCriticalityColor = (level: CriticalityLevel) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (applicableStandards.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        Selecione as normas aplicáveis para definir a criticidade
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Label className="text-sm font-medium">Criticidade por Norma</Label>
      {applicableStandards.map((standard) => (
        <div key={standard} className="space-y-2">
          <div className="flex items-center space-x-2">
            <Badge className={
              standard === 'ISO_9001' ? 'bg-blue-100 text-blue-800' :
              standard === 'ISO_14001' ? 'bg-green-100 text-green-800' :
              'bg-orange-100 text-orange-800'
            }>
              {standard.replace('_', ' ')}
            </Badge>
            <span className="text-sm text-gray-600">{STANDARD_LABELS[standard]}</span>
          </div>
          
          <Select
            value={criticality[standard] || ''}
            onValueChange={(value) => handleCriticalityChange(standard, value as CriticalityLevel)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione a criticidade" />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(CRITICALITY_LABELS) as CriticalityLevel[]).map((level) => (
                <SelectItem key={level} value={level}>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className={getCriticalityColor(level)}>
                      {CRITICALITY_LABELS[level]}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
};
