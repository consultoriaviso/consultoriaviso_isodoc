
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Indicator } from "@/types/indicator";

interface AlertCardsProps {
  metrics: Indicator[];
  onViewIndicator: (indicator: Indicator) => void;
}

export const AlertCards = ({ metrics, onViewIndicator }: AlertCardsProps) => {
  const handleViewDetails = (indicator: Indicator) => {
    onViewIndicator(indicator);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="border-amber-200">
        <CardHeader className="pb-2 flex flex-row items-start space-x-4">
          <AlertTriangle className="h-5 w-5 text-amber-500 mt-1" />
          <div>
            <CardTitle>Indicadores em Alerta</CardTitle>
            <CardDescription>
              Requerem atenção para prevenir não conformidades
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {metrics.filter(m => m.status === "alerta" || m.status === "nao_conforme").slice(0, 2).map((metric) => (
              <div key={metric.id} className="p-3 bg-amber-50 rounded-md">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium">{metric.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {metric.currentValue}{metric.unit === "percentage" ? "%" : metric.unit === "ltifr" ? "" : ""} / Meta: {metric.target}{metric.unit === "percentage" ? "%" : metric.unit === "ltifr" ? "" : ""}
                    </p>
                    <div className="flex gap-1 mt-1">
                      {metric.applicableStandards.map((standard) => (
                        <Badge key={standard} variant="outline" className="text-xs">
                          {standard.replace('_', ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleViewDetails(metric)}>
                    Ver Detalhes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-green-200">
        <CardHeader className="pb-2 flex flex-row items-start space-x-4">
          <CheckCircle2 className="h-5 w-5 text-green-500 mt-1" />
          <div>
            <CardTitle>Indicadores Conformes</CardTitle>
            <CardDescription>
              Estão atingindo ou superando as metas estabelecidas
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {metrics.filter(m => m.status === "conforme").slice(0, 2).map((metric) => (
              <div key={metric.id} className="p-3 bg-green-50 rounded-md">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium">{metric.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {metric.currentValue}{metric.unit === "percentage" ? "%" : metric.unit === "ltifr" ? "" : ""} / Meta: {metric.target}{metric.unit === "percentage" ? "%" : metric.unit === "ltifr" ? "" : ""}
                    </p>
                    <div className="flex gap-1 mt-1">
                      {metric.applicableStandards.map((standard) => (
                        <Badge key={standard} variant="outline" className="text-xs">
                          {standard.replace('_', ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleViewDetails(metric)}>
                    Ver Detalhes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
