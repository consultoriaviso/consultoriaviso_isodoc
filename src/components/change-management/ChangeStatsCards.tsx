
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { 
  ArrowUpDown, 
  Calendar, 
  Clock, 
  PercentCircle, 
  AlertCircle, 
  TrendingUp, 
  TrendingDown 
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface ChangeStatsCardsProps {
  stats: {
    totalChanges: number;
    pendingApprovals: number;
    overdueChanges: number;
    successRate: number;
    avgApprovalTime: number;
    previousSuccessRate?: number;
    previousApprovalTime?: number;
  };
}

export function ChangeStatsCards({ stats }: ChangeStatsCardsProps) {
  // Calculate trends
  const successTrend = stats.previousSuccessRate 
    ? stats.successRate - stats.previousSuccessRate
    : null;
  
  const approvalTimeTrend = stats.previousApprovalTime 
    ? stats.avgApprovalTime - stats.previousApprovalTime
    : null;

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-5">
      <Popover>
        <PopoverTrigger asChild>
          <Card className="hover:bg-muted/5 transition-colors cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Mudanças</CardTitle>
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalChanges}</div>
            </CardContent>
          </Card>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="space-y-2">
            <h4 className="font-medium">Total de Mudanças</h4>
            <p className="text-sm text-muted-foreground">
              Número total de mudanças registradas no sistema, independente do status.
            </p>
          </div>
        </PopoverContent>
      </Popover>
      
      <Popover>
        <PopoverTrigger asChild>
          <Card className="hover:bg-yellow-50 transition-colors cursor-pointer border-l-4 border-l-yellow-400">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aguardando Aprovação</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
            </CardContent>
          </Card>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="space-y-2">
            <h4 className="font-medium">Aguardando Aprovação</h4>
            <p className="text-sm text-muted-foreground">
              Mudanças que foram solicitadas e aguardam aprovação dos responsáveis.
            </p>
          </div>
        </PopoverContent>
      </Popover>
      
      <Popover>
        <PopoverTrigger asChild>
          <Card className="hover:bg-red-50 transition-colors cursor-pointer border-l-4 border-l-red-400">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mudanças Atrasadas</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.overdueChanges}</div>
            </CardContent>
          </Card>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="space-y-2">
            <h4 className="font-medium">Mudanças Atrasadas</h4>
            <p className="text-sm text-muted-foreground">
              Mudanças que estão além do prazo estimado para implementação.
            </p>
          </div>
        </PopoverContent>
      </Popover>
      
      <Popover>
        <PopoverTrigger asChild>
          <Card className={cn(
            "hover:bg-green-50 transition-colors cursor-pointer border-l-4",
            successTrend === null 
              ? "border-l-gray-400"
              : successTrend >= 0 
                ? "border-l-green-400" 
                : "border-l-red-400"
          )}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taxa de Sucesso</CardTitle>
              <div className="flex items-center gap-1">
                {successTrend !== null && (
                  successTrend >= 0 
                    ? <TrendingUp className="h-3 w-3 text-green-500" /> 
                    : <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <PercentCircle className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <div className="text-2xl font-bold">{stats.successRate.toFixed(1)}%</div>
                {successTrend !== null && (
                  <div className={cn(
                    "text-xs",
                    successTrend >= 0 ? "text-green-500" : "text-red-500"
                  )}>
                    {successTrend >= 0 ? "+" : ""}{successTrend.toFixed(1)}% este mês
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="space-y-2">
            <h4 className="font-medium">Taxa de Sucesso</h4>
            <p className="text-sm text-muted-foreground">
              Percentual de mudanças implementadas com sucesso em relação ao total de mudanças.
            </p>
          </div>
        </PopoverContent>
      </Popover>
      
      <Popover>
        <PopoverTrigger asChild>
          <Card className={cn(
            "hover:bg-blue-50 transition-colors cursor-pointer border-l-4",
            approvalTimeTrend === null 
              ? "border-l-gray-400" 
              : approvalTimeTrend <= 0 
                ? "border-l-green-400" 
                : "border-l-red-400"
          )}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tempo de Aprovação</CardTitle>
              <div className="flex items-center gap-1">
                {approvalTimeTrend !== null && (
                  approvalTimeTrend <= 0 
                    ? <TrendingDown className="h-3 w-3 text-green-500" /> 
                    : <TrendingUp className="h-3 w-3 text-red-500" />
                )}
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <div className="text-2xl font-bold">{stats.avgApprovalTime.toFixed(1)} dias</div>
                {approvalTimeTrend !== null && (
                  <div className={cn(
                    "text-xs",
                    approvalTimeTrend <= 0 ? "text-green-500" : "text-red-500"
                  )}>
                    {approvalTimeTrend <= 0 ? "" : "+"}{approvalTimeTrend.toFixed(1)} dias este mês
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="space-y-2">
            <h4 className="font-medium">Tempo Médio de Aprovação</h4>
            <p className="text-sm text-muted-foreground">
              Tempo médio entre a criação da solicitação de mudança e sua aprovação em dias.
            </p>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
