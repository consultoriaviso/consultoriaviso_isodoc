
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Clock, LayoutGrid, CheckCircle, AlertCircle, GitPullRequest, Activity } from "lucide-react";

interface ProcessStatsCardsProps {
  stats: {
    totalProcesses: number;
    activeProcesses: number;
    completedExecutions: number;
    delayedExecutions: number;
    avgExecutionTime: number;
  };
}

export function ProcessStatsCards({ stats }: ProcessStatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total de Processos
          </CardTitle>
          <LayoutGrid className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalProcesses}</div>
          <p className="text-xs text-muted-foreground">
            {stats.activeProcesses} ativos
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Execuções Concluídas
          </CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.completedExecutions}</div>
          <p className="text-xs text-muted-foreground">
            {Math.round((stats.completedExecutions / (stats.completedExecutions + stats.delayedExecutions)) * 100)}% de eficácia
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Tempo Médio de Execução
          </CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.avgExecutionTime} h</div>
          <p className="text-xs text-muted-foreground">
            Por processo completado
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Execuções com Desvios
          </CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.delayedExecutions}</div>
          <p className="text-xs text-muted-foreground">
            {stats.delayedExecutions > 0 ? "Necessitam atenção" : "Tudo certo!"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
