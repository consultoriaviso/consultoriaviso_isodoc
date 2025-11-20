
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  ISOStandard, 
  CriticalityByStandard, 
  QualityCriticality,
  EnvironmentalCriticality,
  SafetyCriticality,
  STANDARD_LABELS,
  CRITICALITY_LABELS 
} from "@/types/maintenance";

interface CriticalityByStandardSelectorProps {
  applicableStandards: ISOStandard[];
  criticality: CriticalityByStandard;
  onChange: (criticality: CriticalityByStandard) => void;
}

export const CriticalityByStandardSelector: React.FC<CriticalityByStandardSelectorProps> = ({
  applicableStandards,
  criticality,
  onChange
}) => {
  const handleCriticalityChange = (standard: ISOStandard, value: string) => {
    onChange({
      ...criticality,
      [standard]: value as any
    });
  };

  const getCriticalityOptions = (standard: ISOStandard) => {
    switch (standard) {
      case 'ISO_9001':
        return ['low', 'medium', 'high', 'critical'] as QualityCriticality[];
      case 'ISO_14001':
        return ['low', 'critical_environmental', 'critical_legal', 'critical_emergency'] as EnvironmentalCriticality[];
      case 'ISO_45001':
        return ['low', 'critical_operational', 'critical_legal', 'critical_vital'] as SafetyCriticality[];
      default:
        return [];
    }
  };

  const getCriticalityColor = (level: string) => {
    if (level.includes('critical') || level === 'high') {
      return 'bg-red-100 text-red-800';
    } else if (level === 'medium') {
      return 'bg-yellow-100 text-yellow-800';
    } else {
      return 'bg-green-100 text-green-800';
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
            onValueChange={(value) => handleCriticalityChange(standard, value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione a criticidade" />
            </SelectTrigger>
            <SelectContent>
              {getCriticalityOptions(standard).map((level) => (
                <SelectItem key={level} value={level}>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className={getCriticalityColor(level)}>
                      {CRITICALITY_LABELS[level as keyof typeof CRITICALITY_LABELS]}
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
