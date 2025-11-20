
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Bell, Mail, MessageSquare } from "lucide-react";
import { toast } from "sonner";

interface AlertsSettingsProps {
  onBack: () => void;
}

export function AlertsSettings({ onBack }: AlertsSettingsProps) {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [systemAlerts, setSystemAlerts] = useState(true);
  const [deadlineAlert, setDeadlineAlert] = useState(7);
  const [overdueAlert, setOverdueAlert] = useState(true);
  const [reviewScheduledAlert, setReviewScheduledAlert] = useState(true);

  const handleSave = () => {
    // Aqui seria implementada a lógica para salvar as configurações
    toast.success("Configurações de alertas salvas com sucesso!");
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
              <h1 className="text-2xl font-bold">Configurar Alertas</h1>
              <p className="text-muted-foreground">Configure notificações para prazos e eventos importantes</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="mr-2 h-5 w-5" />
                Tipos de Notificação
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4" />
                  <Label htmlFor="system-alerts">Alertas no sistema</Label>
                </div>
                <Switch
                  id="system-alerts"
                  checked={systemAlerts}
                  onCheckedChange={setSystemAlerts}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <Label htmlFor="email-alerts">Alertas por email</Label>
                </div>
                <Switch
                  id="email-alerts"
                  checked={emailAlerts}
                  onCheckedChange={setEmailAlerts}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configurações de Prazo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="deadline-alert">Alertar sobre prazos (dias antes)</Label>
                <Input
                  id="deadline-alert"
                  type="number"
                  value={deadlineAlert}
                  onChange={(e) => setDeadlineAlert(Number(e.target.value))}
                  className="w-32"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Enviar alerta quando faltar este número de dias para o prazo
                </p>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="overdue-alert">Alertar sobre ações em atraso</Label>
                <Switch
                  id="overdue-alert"
                  checked={overdueAlert}
                  onCheckedChange={setOverdueAlert}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="review-scheduled-alert">Alertar sobre análises agendadas</Label>
                <Switch
                  id="review-scheduled-alert"
                  checked={reviewScheduledAlert}
                  onCheckedChange={setReviewScheduledAlert}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Destinatários dos Alertas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Direção</Label>
                  <p className="text-sm text-muted-foreground">Recebe todos os alertas</p>
                </div>
                <div>
                  <Label>Responsáveis por ações</Label>
                  <p className="text-sm text-muted-foreground">Recebe alertas de suas ações</p>
                </div>
                <div>
                  <Label>Representante da Direção</Label>
                  <p className="text-sm text-muted-foreground">Recebe alertas de cronograma</p>
                </div>
                <div>
                  <Label>Participantes</Label>
                  <p className="text-sm text-muted-foreground">Recebe convites e lembretes</p>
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
