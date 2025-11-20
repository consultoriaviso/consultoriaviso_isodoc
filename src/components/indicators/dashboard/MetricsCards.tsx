
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity } from "lucide-react";
import { Indicator } from "@/types/indicator";

interface MetricsCardsProps {
  metrics: Indicator[];
}

export const MetricsCards = ({ metrics }: MetricsCardsProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.id} className={metric.status === "nao_conforme" ? "border-red-200" : ""}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
                <div className="flex gap-1">
                  {metric.applicableStandards.map((standard) => (
                    <Badge key={standard} variant="outline" className="text-xs">
                      {standard.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
              <Badge
                variant={metric.status === "conforme" ? "default" : metric.status === "alerta" ? "outline" : "destructive"}
                className="ml-2"
              >
                {metric.status === "conforme" ? "Conforme" : metric.status === "alerta" ? "Alerta" : "Não Conforme"}
              </Badge>
            </div>
            <CardDescription>Meta: {metric.target}{metric.unit === "percentage" ? "%" : metric.unit === "ltifr" ? "" : ""}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold">
                {metric.currentValue}{metric.unit === "percentage" ? "%" : metric.unit === "ltifr" ? "" : ""}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                <Activity className="h-4 w-4 mr-1" />
                Última atualização
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
