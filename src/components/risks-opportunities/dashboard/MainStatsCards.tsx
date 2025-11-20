
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";
import { MultiStandardRiskOpportunity } from "@/types/multi-standard";

interface MainStatsCardsProps {
  stats: {
    totalRisks: number;
    totalOpportunities: number;
    resolvedRisks: number;
    implementedOpportunities: number;
    highPriorityRisks: number;
    highPriorityOpportunities: number;
    lastMonthRisksChange: number;
    lastMonthOpportunitiesChange: number;
  };
  highPriorityRisks: MultiStandardRiskOpportunity[];
  highPriorityOpportunities: MultiStandardRiskOpportunity[];
}

export function MainStatsCards({ stats, highPriorityRisks, highPriorityOpportunities }: MainStatsCardsProps) {
  const riskCompletionPercentage = stats.totalRisks > 0 
    ? Math.round((stats.resolvedRisks / stats.totalRisks) * 100) 
    : 0;
  
  const opportunityCompletionPercentage = stats.totalOpportunities > 0 
    ? Math.round((stats.implementedOpportunities / stats.totalOpportunities) * 100) 
    : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Total de Riscos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalRisks}</div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-muted-foreground">
              {riskCompletionPercentage}% resolvidos
            </p>
            <div className="flex items-center text-xs">
              {stats.lastMonthRisksChange > 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                  <span className="text-green-500">+{stats.lastMonthRisksChange}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                  <span className="text-red-500">{stats.lastMonthRisksChange}%</span>
                </>
              )}
              <span className="ml-1 text-muted-foreground">este mês</span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div 
              className="bg-red-500 h-2 rounded-full" 
              style={{ width: `${riskCompletionPercentage}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Total de Oportunidades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalOpportunities}</div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-muted-foreground">
              {opportunityCompletionPercentage}% implementadas
            </p>
            <div className="flex items-center text-xs">
              {stats.lastMonthOpportunitiesChange > 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                  <span className="text-green-500">+{stats.lastMonthOpportunitiesChange}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                  <span className="text-red-500">{stats.lastMonthOpportunitiesChange}%</span>
                </>
              )}
              <span className="ml-1 text-muted-foreground">este mês</span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div 
              className="bg-blue-500 h-2 rounded-full" 
              style={{ width: `${opportunityCompletionPercentage}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Riscos de Alta Prioridade</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{stats.highPriorityRisks}</div>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.totalRisks > 0 
              ? Math.round((stats.highPriorityRisks / stats.totalRisks) * 100) 
              : 0}% do total
          </p>
          <div className="mt-3 space-y-2">
            {highPriorityRisks.map((risk) => (
              <div key={risk.id} className="flex items-center justify-between text-xs">
                <span className="truncate max-w-[150px]">{risk.description}</span>
                <Badge variant={risk.status === 'resolvido' ? 'default' : 'destructive'}>
                  {risk.status === 'aberto' ? 'Aberto' : 
                   risk.status === 'em_andamento' ? 'Em andamento' : 'Resolvido'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      <Card className="border rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Oportunidades de Alta Prioridade</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">{stats.highPriorityOpportunities}</div>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.totalOpportunities > 0 
              ? Math.round((stats.highPriorityOpportunities / stats.totalOpportunities) * 100) 
              : 0}% do total
          </p>
          <div className="mt-3 space-y-2">
            {highPriorityOpportunities.map((opportunity) => (
              <div key={opportunity.id} className="flex items-center justify-between text-xs">
                <span className="truncate max-w-[150px]">{opportunity.description}</span>
                <Badge variant={opportunity.status === 'resolvido' ? 'default' : 'secondary'}>
                  {opportunity.status === 'aberto' ? 'Aberta' : 
                   opportunity.status === 'em_andamento' ? 'Em andamento' : 'Implementada'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
