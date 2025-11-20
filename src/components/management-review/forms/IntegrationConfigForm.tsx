
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Settings, Database, Zap } from "lucide-react";
import { ISOStandard, SyncFrequency, IntegrationConfig } from "@/types/multi-standard-management-review";

interface IntegrationConfigFormProps {
  selectedStandards: ISOStandard[];
  configs: IntegrationConfig[];
  onConfigsChange: (configs: IntegrationConfig[]) => void;
  isReadOnly: boolean;
}

const MODULE_INTEGRATIONS = {
  ISO_9001: [
    { module: 'customer-satisfaction', name: 'Satisfação do Cliente' },
    { module: 'non-conformities', name: 'Não Conformidades Qualidade' },
    { module: 'audits', name: 'Auditorias Internas' },
    { module: 'indicators', name: 'Indicadores de Qualidade' }
  ],
  ISO_14001: [
    { module: 'environmental-aspects', name: 'Aspectos e Impactos' },
    { module: 'environmental-monitoring', name: 'Monitoramento Ambiental' },
    { module: 'legal-requirements', name: 'Requisitos Legais' },
    { module: 'environmental-incidents', name: 'Incidentes Ambientais' }
  ],
  ISO_45001: [
    { module: 'hazard-identification', name: 'Identificação de Perigos' },
    { module: 'safety-monitoring', name: 'Monitoramento SSO' },
    { module: 'safety-incidents', name: 'Acidentes e Incidentes' },
    { module: 'worker-consultation', name: 'Consulta aos Trabalhadores' }
  ]
};

export function IntegrationConfigForm({ 
  selectedStandards, 
  configs, 
  onConfigsChange, 
  isReadOnly 
}: IntegrationConfigFormProps) {
  const [expandedStandard, setExpandedStandard] = useState<ISOStandard | null>(null);

  const updateConfig = (
    standard: ISOStandard, 
    module: string, 
    field: keyof IntegrationConfig, 
    value: any
  ) => {
    const configId = `${standard}_${module}`;
    const existingConfig = configs.find(c => c.id === configId);
    
    if (existingConfig) {
      const updatedConfigs = configs.map(c => 
        c.id === configId ? { ...c, [field]: value } : c
      );
      onConfigsChange(updatedConfigs);
    } else {
      const newConfig: IntegrationConfig = {
        id: configId,
        reviewId: '',
        moduleName: module,
        standard,
        autoImport: false,
        syncFrequency: 'manual',
        integrationData: {},
        [field]: value
      };
      onConfigsChange([...configs, newConfig]);
    }
  };

  const getConfig = (standard: ISOStandard, module: string) => {
    return configs.find(c => c.id === `${standard}_${module}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Configurações de Integração
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {selectedStandards.map(standard => {
          const modules = MODULE_INTEGRATIONS[standard] || [];
          const isExpanded = expandedStandard === standard;
          
          return (
            <div key={standard} className="border rounded-lg p-4">
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedStandard(isExpanded ? null : standard)}
              >
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {standard.replace('_', ' ')}
                  </Badge>
                  <span className="font-medium">
                    Integrações {standard.replace('_', ' ')}
                  </span>
                </div>
                <Button variant="ghost" size="sm">
                  {isExpanded ? '−' : '+'}
                </Button>
              </div>
              
              {isExpanded && (
                <div className="mt-4 space-y-3">
                  {modules.map(({ module, name }) => {
                    const config = getConfig(standard, module);
                    
                    return (
                      <div key={module} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Database className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <Label className="font-medium">{name}</Label>
                            <p className="text-xs text-muted-foreground">
                              Módulo: {module}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={config?.autoImport || false}
                              onCheckedChange={(checked) => 
                                updateConfig(standard, module, 'autoImport', checked)
                              }
                              disabled={isReadOnly}
                            />
                            <Label className="text-sm">Auto Import</Label>
                          </div>
                          
                          <Select
                            value={config?.syncFrequency || 'manual'}
                            onValueChange={(value: SyncFrequency) => 
                              updateConfig(standard, module, 'syncFrequency', value)
                            }
                            disabled={isReadOnly}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="manual">Manual</SelectItem>
                              <SelectItem value="daily">Diário</SelectItem>
                              <SelectItem value="weekly">Semanal</SelectItem>
                              <SelectItem value="realtime">Tempo Real</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        
        {selectedStandards.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Selecione normas para configurar integrações</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
