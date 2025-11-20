
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ISOStandard, SystemType } from "@/types/multi-standard";
import { Shield, Leaf, HardHat } from "lucide-react";

interface StandardSelectorProps {
  selectedStandards: ISOStandard[];
  systemType: SystemType;
  onStandardsChange: (standards: ISOStandard[]) => void;
  onSystemTypeChange: (type: SystemType) => void;
  disabled?: boolean;
}

const standardIcons = {
  ISO_9001: Shield,
  ISO_14001: Leaf,
  ISO_45001: HardHat,
};

const standardInfo = {
  ISO_9001: {
    name: "ISO 9001:2015",
    description: "Sistema de Gestão da Qualidade",
    color: "bg-blue-100 text-blue-800",
  },
  ISO_14001: {
    name: "ISO 14001:2015",
    description: "Sistema de Gestão Ambiental",
    color: "bg-green-100 text-green-800",
  },
  ISO_45001: {
    name: "ISO 45001:2018",
    description: "Sistema de Gestão de SSO",
    color: "bg-orange-100 text-orange-800",
  },
};

export function StandardSelector({
  selectedStandards,
  systemType,
  onStandardsChange,
  onSystemTypeChange,
  disabled = false,
}: StandardSelectorProps) {
  const handleStandardChange = (standard: ISOStandard, checked: boolean) => {
    if (checked) {
      onStandardsChange([...selectedStandards, standard]);
    } else {
      onStandardsChange(selectedStandards.filter(s => s !== standard));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Normas Aplicáveis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label className="text-base font-medium">Selecione as normas aplicáveis:</Label>
          <div className="grid gap-4">
            {Object.entries(standardInfo).map(([key, info]) => {
              const standard = key as ISOStandard;
              const Icon = standardIcons[standard];
              const isSelected = selectedStandards.includes(standard);
              
              return (
                <div 
                  key={standard}
                  className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                    isSelected ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                  }`}
                >
                  <Checkbox
                    id={standard}
                    checked={isSelected}
                    onCheckedChange={(checked) => handleStandardChange(standard, checked as boolean)}
                    disabled={disabled}
                  />
                  <Icon className="h-5 w-5 text-gray-600" />
                  <div className="flex-1">
                    <Label htmlFor={standard} className="cursor-pointer">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{info.name}</span>
                        <Badge variant="secondary" className={info.color}>
                          {info.description}
                        </Badge>
                      </div>
                    </Label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {selectedStandards.length > 1 && (
          <div className="space-y-3">
            <Label className="text-base font-medium">Tipo de Sistema:</Label>
            <RadioGroup 
              value={systemType} 
              onValueChange={(value) => onSystemTypeChange(value as SystemType)}
              disabled={disabled}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="integrated" id="integrated" />
                <Label htmlFor="integrated">Sistema Integrado</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="specific" id="specific" />
                <Label htmlFor="specific">Sistemas Específicos</Label>
              </div>
            </RadioGroup>
            <p className="text-sm text-muted-foreground">
              {systemType === 'integrated' 
                ? 'Os riscos e oportunidades serão avaliados de forma integrada entre as normas selecionadas.'
                : 'Os riscos e oportunidades serão avaliados separadamente para cada norma.'
              }
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
