
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Link, CheckCircle, XCircle, Settings } from "lucide-react";
import { toast } from "sonner";

interface IntegrationsSettingsProps {
  onBack: () => void;
}

export function IntegrationsSettings({ onBack }: IntegrationsSettingsProps) {
  const [nonConformityIntegration, setNonConformityIntegration] = useState(true);
  const [auditIntegration, setAuditIntegration] = useState(true);
  const [indicatorsIntegration, setIndicatorsIntegration] = useState(false);
  const [documentsIntegration, setDocumentsIntegration] = useState(true);
  const [supplierIntegration, setSupplierIntegration] = useState(false);

  const integrations = [
    {
      id: "non-conformity",
      name: "Não Conformidades",
      description: "Importar automaticamente dados de não conformidades e ações corretivas",
      enabled: nonConformityIntegration,
      setEnabled: setNonConformityIntegration,
      status: "connected"
    },
    {
      id: "audits",
      name: "Auditorias",
      description: "Importar resultados de auditorias internas e externas",
      enabled: auditIntegration,
      setEnabled: setAuditIntegration,
      status: "connected"
    },
    {
      id: "indicators",
      name: "Indicadores",
      description: "Importar dados de desempenho dos indicadores",
      enabled: indicatorsIntegration,
      setEnabled: setIndicatorsIntegration,
      status: "disconnected"
    },
    {
      id: "documents",
      name: "Documentos",
      description: "Vincular documentos e procedimentos relevantes",
      enabled: documentsIntegration,
      setEnabled: setDocumentsIntegration,
      status: "connected"
    },
    {
      id: "suppliers",
      name: "Fornecedores",
      description: "Importar avaliações e desempenho de fornecedores",
      enabled: supplierIntegration,
      setEnabled: setSupplierIntegration,
      status: "disconnected"
    }
  ];

  const handleSave = () => {
    // Aqui seria implementada a lógica para salvar as configurações
    toast.success("Configurações de integração salvas com sucesso!");
  };

  const handleConfigure = (integrationId: string) => {
    // Aqui seria implementada a lógica para configurar uma integração específica
    toast.info(`Configurando integração: ${integrationId}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-6 px-4 max-h-screen overflow-y-auto bg-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="p-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar ao Painel de Controle
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Configurar Integrações</h1>
              <p className="text-muted-foreground">Configure integrações com outros módulos do sistema</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Link className="mr-2 h-5 w-5" />
                Módulos Disponíveis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Configure quais módulos do sistema devem fornecer dados automaticamente para as análises críticas
              </p>
              
              <div className="space-y-4">
                {integrations.map((integration) => (
                  <div key={integration.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        {integration.status === "connected" ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <div>
                          <h4 className="font-medium">{integration.name}</h4>
                          <p className="text-sm text-muted-foreground">{integration.description}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={integration.enabled}
                        onCheckedChange={integration.setEnabled}
                        disabled={integration.status === "disconnected"}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleConfigure(integration.id)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configurações de Sincronização</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="sync-frequency">Frequência de sincronização</Label>
                <select className="w-full mt-1 p-2 border rounded-md">
                  <option value="realtime">Tempo real</option>
                  <option value="daily">Diário</option>
                  <option value="weekly">Semanal</option>
                  <option value="manual">Manual</option>
                </select>
              </div>

              <div>
                <Label htmlFor="data-retention">Período de retenção de dados (meses)</Label>
                <Input
                  id="data-retention"
                  type="number"
                  defaultValue={24}
                  className="w-32"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch id="auto-import" defaultChecked />
                <Label htmlFor="auto-import">Importação automática de dados</Label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status das Conexões</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="font-medium text-green-800">3 módulos conectados</span>
                  </div>
                  <p className="text-sm text-green-600 mt-1">Sistema funcionando normalmente</p>
                </div>
                
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-yellow-500" />
                    <span className="font-medium text-yellow-800">2 módulos pendentes</span>
                  </div>
                  <p className="text-sm text-yellow-600 mt-1">Configuração necessária</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={onBack}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Salvar Configurações
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
