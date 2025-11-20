
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, AlertTriangle, CheckCircle, Activity, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const IndicatorStats = () => {
  // Estes dados seriam obtidos do backend em uma implementação real
  const stats = [
    {
      title: "Taxa de Conformidade",
      value: "85%",
      target: "95%",
      progress: 85,
      status: "alerta",
      icon: CheckCircle,
      trend: "up",
      trendValue: "+2%",
    },
    {
      title: "NCs Resolvidas",
      value: "92%",
      target: "90%",
      progress: 92,
      status: "conforme",
      icon: TrendingUp,
      trend: "up",
      trendValue: "+5%",
    },
    {
      title: "Auditorias Concluídas",
      value: "75%",
      target: "80%",
      progress: 75,
      status: "alerta",
      icon: Activity,
      trend: "down",
      trendValue: "-3%",
    },
    {
      title: "Documentos Atualizados",
      value: "98%",
      target: "95%",
      progress: 98,
      status: "conforme",
      icon: AlertTriangle,
      trend: "up",
      trendValue: "+1%",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="transition-all hover:shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground text-sm">{stat.title}</span>
              <stat.icon
                className={cn(
                  "h-5 w-5",
                  stat.status === "conforme" ? "text-green-500" : 
                  stat.status === "alerta" ? "text-yellow-500" : "text-red-500"
                )}
              />
            </div>
            <div className="flex items-end justify-between mb-2">
              <div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">Meta: {stat.target}</p>
              </div>
              <div className={cn(
                "flex items-center text-xs font-medium",
                stat.trend === "up" ? "text-green-600" : "text-red-600"
              )}>
                {stat.trend === "up" ? 
                  <TrendingUp className="h-3 w-3 mr-1" /> : 
                  <TrendingDown className="h-3 w-3 mr-1" />
                }
                {stat.trendValue}
              </div>
            </div>
            <Progress 
              value={stat.progress} 
              className="h-2" 
              indicatorClassName={cn(
                stat.status === "conforme" ? "bg-green-500" : 
                stat.status === "alerta" ? "bg-yellow-500" : "bg-red-500"
              )}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
