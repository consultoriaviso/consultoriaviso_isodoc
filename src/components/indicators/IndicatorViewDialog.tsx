
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Indicator } from "@/types/indicator";
import { Calendar, Target, User, BarChart3, Building2, Clock, Database } from "lucide-react";

interface IndicatorViewDialogProps {
  open: boolean;
  onClose: () => void;
  indicator: Indicator | null;
}

export const IndicatorViewDialog = ({ open, onClose, indicator }: IndicatorViewDialogProps) => {
  if (!indicator) return null;

  const getFrequencyText = (frequency: string): string => {
    const frequencyMap = {
      daily: "Diária",
      weekly: "Semanal", 
      monthly: "Mensal",
      quarterly: "Trimestral",
      yearly: "Anual"
    };
    return frequencyMap[frequency as keyof typeof frequencyMap] || frequency;
  };

  const getUnitText = (unit: string): string => {
    const unitMap = {
      percentage: "%",
      quantity: "Quantidade",
      time: "Tempo",
      currency: "R$",
      kwh: "kWh",
      m3: "m³",
      kg: "kg",
      kg_co2: "kg CO₂",
      liters: "Litros",
      tons: "Toneladas",
      ltifr: "LTIFR",
      trifr: "TRIFR",
      hours_without_accidents: "Horas sem Acidentes",
      training_hours: "Horas de Treinamento",
      incidents_per_month: "Incidentes/Mês"
    };
    return unitMap[unit as keyof typeof unitMap] || unit;
  };

  const getTypeText = (type: string): string => {
    const typeMap = {
      process: "Processo",
      outcome: "Resultado", 
      leading: "Proativo",
      lagging: "Reativo"
    };
    return typeMap[type as keyof typeof typeMap] || type;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            {indicator.name}
          </DialogTitle>
          <DialogDescription>
            Detalhes completos do indicador
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Normas Aplicáveis */}
          <div>
            <h4 className="font-medium mb-2">Normas Aplicáveis</h4>
            <div className="flex gap-2 flex-wrap">
              {indicator.applicableStandards?.map((standard) => (
                <Badge key={standard} variant="outline">
                  {standard.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Informações Básicas */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Processo:</span>
                <span className="text-sm">{indicator.process}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Meta:</span>
                <span className="text-sm">{indicator.target} {getUnitText(indicator.unit)}</span>
              </div>

              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Tipo:</span>
                <span className="text-sm">{getTypeText(indicator.indicatorType)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Frequência:</span>
                <span className="text-sm">{getFrequencyText(indicator.frequency)}</span>
              </div>

              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Fonte:</span>
                <span className="text-sm">{indicator.dataSource}</span>
              </div>

              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Responsável:</span>
                <span className="text-sm">{indicator.responsibleId}</span>
              </div>
            </div>
          </div>

          {indicator.description && (
            <>
              <Separator />
              <div>
                <h4 className="font-medium mb-2">Descrição</h4>
                <p className="text-sm text-muted-foreground">{indicator.description}</p>
              </div>
            </>
          )}

          <Separator />

          {/* Período de Vigência */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Data Inicial:</span>
              <span className="text-sm">
                {new Date(indicator.startDate).toLocaleDateString('pt-BR')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Data Final:</span>
              <span className="text-sm">
                {new Date(indicator.endDate).toLocaleDateString('pt-BR')}
              </span>
            </div>
          </div>

          {/* Valor Atual e Status */}
          {(indicator.currentValue !== undefined || indicator.status) && (
            <>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                {indicator.currentValue !== undefined && (
                  <div>
                    <span className="text-sm font-medium">Valor Atual:</span>
                    <div className="text-lg font-bold">
                      {indicator.currentValue} {getUnitText(indicator.unit)}
                    </div>
                  </div>
                )}
                {indicator.status && (
                  <div>
                    <span className="text-sm font-medium">Status:</span>
                    <div className="mt-1">
                      <Badge
                        variant={
                          indicator.status === "conforme"
                            ? "default"
                            : indicator.status === "alerta"
                            ? "outline"
                            : "destructive"
                        }
                      >
                        {indicator.status === "conforme"
                          ? "Conforme"
                          : indicator.status === "alerta"
                          ? "Alerta"
                          : "Não Conforme"}
                      </Badge>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Campos Específicos por Norma */}
          {(indicator.environmentalAspect || indicator.safetyHazard) && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="font-medium">Informações Específicas</h4>
                {indicator.environmentalAspect && (
                  <div>
                    <span className="text-sm font-medium text-green-700">Aspecto Ambiental (ISO 14001):</span>
                    <p className="text-sm text-muted-foreground">{indicator.environmentalAspect}</p>
                  </div>
                )}
                {indicator.safetyHazard && (
                  <div>
                    <span className="text-sm font-medium text-orange-700">Perigo/Risco SSO (ISO 45001):</span>
                    <p className="text-sm text-muted-foreground">{indicator.safetyHazard}</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Referência Legal */}
          {indicator.legalRequirementRef && (
            <>
              <Separator />
              <div>
                <span className="text-sm font-medium">Referência Legal:</span>
                <p className="text-sm text-muted-foreground">{indicator.legalRequirementRef}</p>
                {indicator.regulatoryRequirement && (
                  <Badge variant="secondary" className="mt-1">
                    Requisito Regulatório
                  </Badge>
                )}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
