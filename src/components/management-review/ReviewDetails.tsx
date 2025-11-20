
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Download, Edit, Users, Calendar, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { ManagementReview, ActionStatus, Priority } from "@/types/management-review";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ReviewDetailsProps {
  review: ManagementReview;
  onBack: () => void;
  onEdit: () => void;
}

export function ReviewDetails({ review, onBack, onEdit }: ReviewDetailsProps) {
  const getStatusColor = (status: ActionStatus) => {
    switch (status) {
      case "Completed": return "bg-green-100 text-green-800";
      case "InProgress": return "bg-blue-100 text-blue-800";
      case "NotStarted": return "bg-gray-100 text-gray-800";
      case "Overdue": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case "High": return "bg-red-100 text-red-800";
      case "Medium": return "bg-yellow-100 text-yellow-800";
      case "Low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getActionIcon = (status: ActionStatus) => {
    switch (status) {
      case "Completed": return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "InProgress": return <Clock className="h-4 w-4 text-blue-500" />;
      case "Overdue": return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const completedActions = review.actions.filter(a => a.status === "Completed").length;
  const totalActions = review.actions.length;
  const completionPercentage = totalActions > 0 ? (completedActions / totalActions) * 100 : 0;

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-6 px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onBack} className="p-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar ao Painel de Controle
            </Button>
            <div>
              <h1 className="text-2xl font-bold">
                Análise Crítica - {format(review.date, "dd/MM/yyyy", { locale: ptBR })}
              </h1>
              <p className="text-muted-foreground">
                Status: <Badge variant="secondary">{review.status}</Badge>
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>

        <div className="max-h-[calc(100vh-200px)] overflow-y-auto bg-white space-y-6">
          {/* Resumo Executivo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Resumo Executivo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{review.participants.length}</div>
                  <div className="text-sm text-muted-foreground">Participantes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{completedActions}</div>
                  <div className="text-sm text-muted-foreground">Ações Concluídas</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{Math.round(completionPercentage)}%</div>
                  <div className="text-sm text-muted-foreground">Taxa de Conclusão</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Participantes */}
          <Card>
            <CardHeader>
              <CardTitle>Participantes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {review.participants.map((participant) => (
                  <div key={participant.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium">{participant.name}</div>
                      <div className="text-sm text-muted-foreground">{participant.role}</div>
                      <div className="text-xs text-muted-foreground">{participant.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Contexto da Organização */}
          <Card>
            <CardHeader>
              <CardTitle>Contexto da Organização</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Questões Internas</h4>
                <p className="text-sm text-muted-foreground">{review.context.internalIssues}</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Questões Externas</h4>
                <p className="text-sm text-muted-foreground">{review.context.externalIssues}</p>
              </div>
            </CardContent>
          </Card>

          {/* Desempenho do Cliente */}
          <Card>
            <CardHeader>
              <CardTitle>Feedback do Cliente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4 mb-4">
                <div className="text-3xl font-bold text-blue-600">
                  {review.customerFeedback.score.toFixed(1)}
                </div>
                <div>
                  <div className="text-sm font-medium">Pontuação de Satisfação</div>
                  <Badge variant="secondary">{review.customerFeedback.aiSentiment}</Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{review.customerFeedback.comments}</p>
            </CardContent>
          </Card>

          {/* Desempenho dos Processos */}
          <Card>
            <CardHeader>
              <CardTitle>Desempenho dos Processos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {review.processPerformance.map((perf, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">{perf.process}</h4>
                      <Badge variant={perf.kpi >= perf.target ? "default" : "destructive"}>
                        {perf.kpi >= perf.target ? "Meta Atingida" : "Abaixo da Meta"}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">KPI Atual</div>
                        <div className="text-xl font-bold">{perf.kpi}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Meta</div>
                        <div className="text-xl font-bold">{perf.target}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Performance</div>
                        <Progress value={(perf.kpi / perf.target) * 100} className="mt-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Política e Objetivos da Qualidade */}
          <Card>
            <CardHeader>
              <CardTitle>Política e Objetivos da Qualidade</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Política da Qualidade</h4>
                <p className="text-sm text-muted-foreground">{review.qualityPolicyReview}</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Objetivos da Qualidade</h4>
                <p className="text-sm text-muted-foreground">{review.qualityObjectivesReview}</p>
              </div>
            </CardContent>
          </Card>

          {/* Decisões */}
          <Card>
            <CardHeader>
              <CardTitle>Decisões da Análise Crítica</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{review.decisions}</p>
            </CardContent>
          </Card>

          {/* Ações */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Resultantes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {review.actions.map((action) => (
                  <div key={action.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-3">
                        {getActionIcon(action.status)}
                        <div className="flex-1">
                          <h4 className="font-medium">{action.description}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            Responsável: {action.responsible.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Badge className={getStatusColor(action.status)}>
                          {action.status === "Completed" ? "Concluída" :
                           action.status === "InProgress" ? "Em Andamento" :
                           action.status === "Overdue" ? "Atrasada" : "Não Iniciada"}
                        </Badge>
                        <Badge className={getPriorityColor(action.priority)}>
                          {action.priority === "High" ? "Alta" :
                           action.priority === "Medium" ? "Média" : "Baixa"}
                        </Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Prazo: </span>
                        {format(action.deadline, "dd/MM/yyyy", { locale: ptBR })}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Recursos: </span>
                        {action.resources}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Indicador: </span>
                        {action.effectivenessIndicator}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
