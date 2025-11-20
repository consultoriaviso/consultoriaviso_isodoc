
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TreePine, Shield, Award, Plus, Calendar, TrendingUp } from "lucide-react";
import { useMultiStandardManagementReview } from "@/hooks/useMultiStandardManagementReview";
import { ISOStandard } from "@/types/multi-standard-management-review";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface MultiStandardDashboardProps {
  onNewReview: () => void;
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

export function MultiStandardDashboard({ onNewReview }: MultiStandardDashboardProps) {
  const { reviews, isLoading, getReviewsByStandard, getIntegratedReviews } = useMultiStandardManagementReview();

  const getStandardStats = (standard: ISOStandard) => {
    const standardReviews = getReviewsByStandard(standard);
    return {
      total: standardReviews.length,
      planned: standardReviews.filter(r => r.status === 'Planned').length,
      inProgress: standardReviews.filter(r => r.status === 'InProgress').length,
      completed: standardReviews.filter(r => r.status === 'Completed').length
    };
  };

  const integratedReviews = getIntegratedReviews();
  const recentReviews = reviews.slice(0, 5);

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
          <h1 className="text-3xl font-bold">Análise Crítica Multi-Norma</h1>
          <p className="text-muted-foreground">
            Gestão integrada das análises críticas pela direção
          </p>
        </div>
        <Button onClick={onNewReview}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Análise Crítica
        </Button>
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

      {/* Sistema Integrado */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Sistema Integrado de Gestão
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{integratedReviews.length}</div>
              <div className="text-sm text-muted-foreground">
                Análises críticas integradas realizadas
              </div>
            </div>
            <Badge variant="secondary" className="text-purple-600">
              Integrado
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Análises Recentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Análises Críticas Recentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentReviews.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma análise crítica encontrada</p>
              <Button variant="outline" onClick={onNewReview} className="mt-4">
                Criar primeira análise crítica
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentReviews.map(review => (
                <div key={review.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {review.applicableStandards.map(standard => {
                        const info = STANDARD_INFO[standard];
                        const Icon = info.icon;
                        return (
                          <Badge key={standard} variant="outline" className="flex items-center gap-1">
                            <Icon className="h-3 w-3" />
                            {info.name}
                          </Badge>
                        );
                      })}
                      <Badge variant={review.systemType === 'integrated' ? 'default' : 'secondary'}>
                        {review.systemType === 'integrated' ? 'Integrado' : 'Específico'}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(review.date), "dd/MM/yyyy", { locale: ptBR })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={
                        review.status === 'Completed' ? 'default' :
                        review.status === 'InProgress' ? 'secondary' : 'outline'
                      }
                    >
                      {review.status === 'InProgress' ? 'Em Andamento' : 
                       review.status === 'Completed' ? 'Concluída' :
                       review.status === 'Planned' ? 'Planejada' : 'Cancelada'}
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
