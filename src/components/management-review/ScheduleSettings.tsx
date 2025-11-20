
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";

interface ScheduleSettingsProps {
  onBack: () => void;
}

export function ScheduleSettings({ onBack }: ScheduleSettingsProps) {
  const [frequency, setFrequency] = useState("quarterly");
  const [autoSchedule, setAutoSchedule] = useState(true);
  const [reminderDays, setReminderDays] = useState(30);
  const [defaultDuration, setDefaultDuration] = useState(4);

  const handleSave = () => {
    // Aqui seria implementada a lógica para salvar as configurações
    toast.success("Configurações de cronograma salvas com sucesso!");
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
              <h1 className="text-2xl font-bold">Configurar Cronograma</h1>
              <p className="text-muted-foreground">Configure a periodicidade e parâmetros das análises críticas</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Frequência das Análises Críticas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="frequency">Periodicidade</Label>
                <Select value={frequency} onValueChange={setFrequency}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a frequência" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Mensal</SelectItem>
                    <SelectItem value="quarterly">Trimestral</SelectItem>
                    <SelectItem value="biannual">Semestral</SelectItem>
                    <SelectItem value="annual">Anual</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  Conforme requisitos da ISO 9001:2015, recomenda-se análises pelo menos anuais
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="auto-schedule"
                  checked={autoSchedule}
                  onCheckedChange={setAutoSchedule}
                />
                <Label htmlFor="auto-schedule">Agendamento automático</Label>
              </div>
              
              {autoSchedule && (
                <div className="ml-6 space-y-4">
                  <div>
                    <Label htmlFor="reminder-days">Lembrete antecipado (dias)</Label>
                    <Input
                      id="reminder-days"
                      type="number"
                      value={reminderDays}
                      onChange={(e) => setReminderDays(Number(e.target.value))}
                      className="w-32"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="mr-2 h-5 w-5" />
                Configurações de Duração
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="default-duration">Duração padrão das reuniões (horas)</Label>
                <Input
                  id="default-duration"
                  type="number"
                  value={defaultDuration}
                  onChange={(e) => setDefaultDuration(Number(e.target.value))}
                  className="w-32"
                />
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
