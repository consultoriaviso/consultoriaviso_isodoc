
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ISOStandard, SystemType } from "@/types/multi-standard-management-review";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface StandardSelectorProps {
  selectedStandards: ISOStandard[];
  systemType: SystemType;
  onStandardsChange: (standards: ISOStandard[]) => void;
  onSystemTypeChange: (type: SystemType) => void;
}

const standardsInfo = {
  ISO_9001: {
    name: "ISO 9001:2015",
    description: "Sistema de Gestão da Qualidade",
    color: "bg-blue-100 text-blue-800",
    requirements: ["Satisfação do cliente", "Melhoria contínua", "Processos", "Liderança"]
  },
  ISO_14001: {
    name: "ISO 14001:2015", 
    description: "Sistema de Gestão Ambiental",
    color: "bg-green-100 text-green-800",
    requirements: ["Aspectos ambientais", "Conformidade legal", "Emergências", "Melhoria"]
  },
  ISO_45001: {
    name: "ISO 45001:2018",
    description: "Sistema de Gestão de SSO",
    color: "bg-orange-100 text-orange-800",
    requirements: ["Perigos e riscos", "Participação", "Emergências", "Melhoria"]
  }
};

export function StandardSelector({ 
  selectedStandards, 
  systemType, 
  onStandardsChange, 
  onSystemTypeChange 
}: StandardSelectorProps) {
  const handleStandardChange = (standard: ISOStandard, checked: boolean) => {
    if (checked) {
      onStandardsChange([...selectedStandards, standard]);
    } else {
      onStandardsChange(selectedStandards.filter(s => s !== standard));
    }
  };

  const isIntegratedSystem = selectedStandards.length > 1;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Normas Aplicáveis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.keys(standardsInfo) as ISOStandard[]).map((standard) => {
              const info = standardsInfo[standard];
              const isSelected = selectedStandards.includes(standard);
              
              return (
                <div
                  key={standard}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    isSelected ? 'border-primary bg-primary/5' : 'border-gray-200'
                  }`}
                  onClick={() => handleStandardChange(standard, !isSelected)}
                >
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      checked={isSelected}
                      onChange={() => {}}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge className={info.color}>{info.name}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {info.description}
                      </p>
                      <div className="space-y-1">
                        {info.requirements.map((req, index) => (
                          <div key={index} className="text-xs text-muted-foreground">
                            • {req}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {selectedStandards.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Tipo de Sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={systemType}
              onValueChange={(value: SystemType) => onSystemTypeChange(value)}
              className="space-y-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="specific" id="specific" />
                <Label htmlFor="specific" className="flex-1">
                  <div className="font-medium">Sistemas Específicos</div>
                  <div className="text-sm text-muted-foreground">
                    Análises críticas separadas por norma
                  </div>
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <RadioGroupItem 
                  value="integrated" 
                  id="integrated" 
                  disabled={!isIntegratedSystem}
                />
                <Label htmlFor="integrated" className="flex-1">
                  <div className="font-medium">Sistema Integrado</div>
                  <div className="text-sm text-muted-foreground">
                    Análise crítica unificada para todas as normas selecionadas
                  </div>
                </Label>
              </div>
            </RadioGroup>

            {isIntegratedSystem && systemType === 'integrated' && (
              <Alert className="mt-4">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  No sistema integrado, todos os requisitos das normas selecionadas serão 
                  consolidados em uma única análise crítica, facilitando a gestão e evitando 
                  duplicações.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
