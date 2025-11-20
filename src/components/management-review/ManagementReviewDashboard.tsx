
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CalendarDays, CheckCircle, Clock } from "lucide-react";
import { DashboardStats } from "@/types/management-review";

interface ManagementReviewDashboardProps {
  stats: DashboardStats;
  lastReviewDate?: Date;
  systemStatus: 'Green' | 'Yellow' | 'Red';
}

export function ManagementReviewDashboard({
  stats,
  lastReviewDate,
  systemStatus,
}: ManagementReviewDashboardProps) {
  const getSystemStatusColor = () => {
    switch (systemStatus) {
      case 'Green': return 'bg-green-100 text-green-800 border-green-300';
      case 'Yellow': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Red': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Análises Realizadas
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReviewsThisYear}</div>
            <p className="text-xs text-muted-foreground">
              No ano corrente
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ações Pendentes
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingActions}</div>
            <p className="text-xs text-muted-foreground">
              Em andamento ou não iniciadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Conclusão no Prazo
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.onTimeCompletionPercentage}%</div>
            <p className="text-xs text-muted-foreground">
              De ações concluídas dentro do prazo
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tempo Médio
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgResolutionTimeDays} dias</div>
            <p className="text-xs text-muted-foreground">
              Para resolução de ações
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Status do Sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`p-4 rounded-md border ${getSystemStatusColor()}`}>
              <div className="font-medium">
                {systemStatus === 'Green' && 'Sistema em conformidade'}
                {systemStatus === 'Yellow' && 'Sistema com pendências'}
                {systemStatus === 'Red' && 'Sistema com não conformidades críticas'}
              </div>
              <p className="text-sm mt-1">
                {lastReviewDate ? (
                  <>Última análise crítica: {lastReviewDate.toLocaleDateString()}</>
                ) : (
                  <>Nenhuma análise crítica registrada</>
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Próximos Passos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Alert>
              <CalendarDays className="h-4 w-4" />
              <AlertTitle>Análise Crítica Programada</AlertTitle>
              <AlertDescription>
                Próxima análise crítica em 15/11/2023
              </AlertDescription>
            </Alert>
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertTitle>Ações Pendentes</AlertTitle>
              <AlertDescription>
                3 ações com prazo de vencimento esta semana
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
