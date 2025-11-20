
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  SurveyType, 
  SatisfactionStandard, 
  SURVEY_TYPE_LABELS 
} from "@/types/multi-standard-satisfaction";

interface SurveyTypeSelectorProps {
  selectedType: SurveyType;
  applicableStandards: SatisfactionStandard[];
  onChange: (type: SurveyType) => void;
  disabled?: boolean;
}

export const SurveyTypeSelector: React.FC<SurveyTypeSelectorProps> = ({
  selectedType,
  applicableStandards,
  onChange,
  disabled = false
}) => {
  // Determinar tipos disponíveis baseados nas normas selecionadas
  const getAvailableTypes = (): SurveyType[] => {
    const types: SurveyType[] = [];
    
    if (applicableStandards.includes('ISO_9001')) {
      types.push('customer_satisfaction');
    }
    
    if (applicableStandards.includes('ISO_14001')) {
      types.push(
        'environmental_awareness',
        'community_impact',
        'environmental_communication'
      );
    }
    
    if (applicableStandards.includes('ISO_45001')) {
      types.push(
        'safety_climate',
        'working_conditions',
        'safety_communication',
        'training_effectiveness',
        'safety_culture'
      );
    }
    
    return types;
  };

  const availableTypes = getAvailableTypes();

  // Auto-selecionar tipo quando há apenas uma opção
  React.useEffect(() => {
    if (availableTypes.length === 1 && selectedType !== availableTypes[0]) {
      onChange(availableTypes[0]);
    }
  }, [availableTypes, selectedType, onChange]);

  const getTypeDescription = (type: SurveyType) => {
    switch (type) {
      case 'customer_satisfaction':
        return 'Pesquisa tradicional de satisfação com produtos/serviços';
      case 'environmental_awareness':
        return 'Avaliação da consciência e engajamento ambiental';
      case 'community_impact':
        return 'Percepção da comunidade sobre impactos ambientais';
      case 'safety_climate':
        return 'Avaliação do clima de segurança no trabalho';
      case 'working_conditions':
        return 'Satisfação com condições e ambiente de trabalho';
      case 'environmental_communication':
        return 'Eficácia da comunicação ambiental';
      case 'safety_communication':
        return 'Eficácia da comunicação de segurança';
      case 'training_effectiveness':
        return 'Eficácia dos treinamentos de segurança';
      case 'safety_culture':
        return 'Avaliação da cultura de segurança organizacional';
      default:
        return '';
    }
  };

  if (availableTypes.length === 0) {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">Tipo de Pesquisa</Label>
        <p className="text-sm text-gray-500">
          Selecione as normas aplicáveis primeiro para determinar os tipos disponíveis
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Tipo de Pesquisa *</Label>
      
      {availableTypes.length === 1 ? (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Badge className="bg-blue-100 text-blue-800">
              {SURVEY_TYPE_LABELS[availableTypes[0]]}
            </Badge>
            <span className="text-sm text-gray-600">
              (Definido automaticamente)
            </span>
          </div>
          <p className="text-xs text-gray-500">
            {getTypeDescription(availableTypes[0])}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <Select
            value={selectedType}
            onValueChange={onChange}
            disabled={disabled}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo de pesquisa" />
            </SelectTrigger>
            <SelectContent>
              {availableTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  <div className="flex flex-col">
                    <span>{SURVEY_TYPE_LABELS[type]}</span>
                    <span className="text-xs text-gray-500">
                      {getTypeDescription(type)}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-1">
        <p className="text-xs font-medium text-gray-600">Normas aplicáveis:</p>
        <div className="flex flex-wrap gap-1">
          {applicableStandards.map((standard) => (
            <Badge 
              key={standard} 
              variant="outline" 
              className="text-xs"
            >
              {standard.replace('_', ' ')}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
};
