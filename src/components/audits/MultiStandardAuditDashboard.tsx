
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TreePine, Shield, Award, Plus, Calendar, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { useMultiStandardAudit } from "@/hooks/useMultiStandardAudit";
import { ISOStandard } from "@/types/multi-standard-audit";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface MultiStandardAuditDashboardProps {
  onNewAudit: () => void;
}

const STANDARD_INFO = {
  ISO_9001: { 
    name: 'ISO 9001', 
    icon: Award, 
    color: 'text-blue-600 bg-blue-50 border-blue-200',
    description: 'Qualidade'
  },
  ISO_14001: { 
    name: 'ISO 14001', 
    icon: TreePine, 
    color: 'text-green-600 bg-green-50 border-green-200',
    description: 'Ambiental'
  },
  ISO_45001: { 
    name: 'ISO 45001', 
    icon: Shield, 
    color: 'text-orange-600 bg-orange-50 border-orange-200',
    description: 'SSO'
  }
};

export function MultiStandardAuditDashboard({ onNewAudit }: MultiStandardAuditDashboardProps) {
  const { audits, analytics, isLoading, getAuditsByStandard, getOverdueActions } = useMultiStandardAudit();

  const getStandardStats = (standard: ISOStandard) => {
    const standardAudits = getAuditsByStandard(standard);
    return {
      total: standardAudits.length,
      planned: standardAudits.filter(a => a.status === 'planned').length,
      inProgress: standardAudits.filter(a => a.status === 'in_progress').length,
      completed: standardAudits.filter(a => a.status === 'completed').length
    };
  };

  const overdueActions = getOverdueActions();
  const recentAudits = audits.slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Auditorias Multi-Norma</h1>
          <p className="text-muted-foreground">
            Sistema integrado de auditorias internas para ISO 9001, 14001 e 45001
          </p>
        </div>
        <Button onClick={onNewAudit}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Auditoria
        </Button>
      </div>

      {/* Stats Principais */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              Total do Ano
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.total_audits_year || 0}</div>
            <div className="text-xs text-muted-foreground">Auditorias realizadas</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-green-600" />
              Concluídas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {audits.filter(a => a.status === 'completed').length}
            </div>
            <div className="text-xs text-muted-foreground">Este mês</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              Em Andamento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {audits.filter(a => a.status === 'in_progress').length}
            </div>
            <div className="text-xs text-muted-foreground">Auditorias ativas</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              Ações Vencidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {overdueActions.length}
            </div>
            <div className="text-xs text-muted-foreground">Correções pendentes</div>
          </CardContent>
        </Card>
      </div>

      {/* Stats por Norma */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(Object.keys(STANDARD_INFO) as ISOStandard[]).map(standard => {
          const info = STANDARD_INFO[standard];
          const stats = getStandardStats(standard);
          const Icon = info.icon;

          return (
            <Card key={standard} className={`border-2 ${info.color}`}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    {info.name}
                  </div>
                  <Badge variant="outline">
                    {info.description}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.total}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                    <div className="text-xs text-muted-foreground">Concluídas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-blue-600">{stats.inProgress}</div>
                    <div className="text-xs text-muted-foreground">Em Andamento</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-yellow-600">{stats.planned}</div>
                    <div className="text-xs text-muted-foreground">Planejadas</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Auditorias Recentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Auditorias Recentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentAudits.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma auditoria encontrada</p>
              <Button variant="outline" onClick={onNewAudit} className="mt-4">
                Criar primeira auditoria
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentAudits.map(audit => (
                <div key={audit.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium">{audit.audit_number}</span>
                      {audit.applicable_standards.map(standard => {
                        const info = STANDARD_INFO[standard];
                        const Icon = info.icon;
                        return (
                          <Badge key={standard} variant="outline" className="flex items-center gap-1">
                            <Icon className="h-3 w-3" />
                            {info.name}
                          </Badge>
                        );
                      })}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(audit.planned_date), "dd/MM/yyyy", { locale: ptBR })}
                      {audit.departments_audited.length > 0 && (
                        <span> • {audit.departments_audited.join(', ')}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={
                        audit.status === 'completed' ? 'default' :
                        audit.status === 'in_progress' ? 'secondary' : 'outline'
                      }
                    >
                      {audit.status === 'in_progress' ? 'Em Andamento' : 
                       audit.status === 'completed' ? 'Concluída' :
                       audit.status === 'planned' ? 'Planejada' : 'Cancelada'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
