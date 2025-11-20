import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Save, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { ManagementReview, User, ProcessPerformance, Action, Priority } from "@/types/management-review";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface NewReviewFormProps {
  onSubmit: (review: Omit<ManagementReview, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function NewReviewForm({ onSubmit, onCancel, isLoading }: NewReviewFormProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [participants, setParticipants] = useState<User[]>([]);
  const [newParticipant, setNewParticipant] = useState({ name: "", email: "", role: "" });
  const [previousActionsText, setPreviousActionsText] = useState("");
  const [internalIssues, setInternalIssues] = useState("");
  const [externalIssues, setExternalIssues] = useState("");
  const [customerScore, setCustomerScore] = useState(0);
  const [customerComments, setCustomerComments] = useState("");
  const [processPerformance, setProcessPerformance] = useState<ProcessPerformance[]>([]);
  const [productConformityScore, setProductConformityScore] = useState(0);
  const [productConformityComments, setProductConformityComments] = useState("");
  const [qualityPolicyReview, setQualityPolicyReview] = useState("");
  const [qualityObjectivesReview, setQualityObjectivesReview] = useState("");
  const [decisions, setDecisions] = useState("");
  const [actions, setActions] = useState<Action[]>([]);

  const addParticipant = () => {
    if (newParticipant.name && newParticipant.email) {
      setParticipants([...participants, { 
        id: Date.now().toString(), 
        ...newParticipant 
      }]);
      setNewParticipant({ name: "", email: "", role: "" });
    }
  };

  const removeParticipant = (id: string) => {
    setParticipants(participants.filter(p => p.id !== id));
  };

  const addProcessPerformance = () => {
    setProcessPerformance([...processPerformance, { process: "", kpi: 0, target: 0 }]);
  };

  const updateProcessPerformance = (index: number, field: keyof ProcessPerformance, value: string | number) => {
    const updated = [...processPerformance];
    updated[index] = { ...updated[index], [field]: value };
    setProcessPerformance(updated);
  };

  const addAction = () => {
    const newAction: Action = {
      id: Date.now().toString(),
      description: "",
      responsible: { id: "", name: "", email: "" },
      deadline: new Date(),
      resources: "",
      effectivenessIndicator: "",
      priority: "Medium",
      status: "NotStarted",
      evidence: []
    };
    setActions([...actions, newAction]);
  };

  const updateAction = (index: number, field: string, value: any) => {
    const updated = [...actions];
    updated[index] = { ...updated[index], [field]: value };
    setActions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const reviewData: Omit<ManagementReview, 'id' | 'createdAt' | 'updatedAt'> = {
      date,
      participants,
      previousActionsStatus: {
        text: previousActionsText,
        attachments: [],
        aiSummary: ""
      },
      context: {
        internalIssues,
        externalIssues,
        attachments: [],
        aiSummary: ""
      },
      customerFeedback: {
        score: customerScore,
        comments: customerComments,
        aiSentiment: customerScore >= 8 ? "Positivo" : customerScore >= 6 ? "Neutro" : "Negativo"
      },
      processPerformance,
      productConformity: {
        score: productConformityScore,
        comments: productConformityComments
      },
      nonConformities: [],
      monitoringResults: {
        data: 0,
        chart: null
      },
      auditResults: [],
      supplierPerformance: [],
      resourceAdequacy: {
        text: "",
        rating: "Adequate",
        calibrationStatus: ""
      },
      riskActionsEffectiveness: [],
      qualityPolicyReview,
      qualityObjectivesReview,
      improvementOpportunities: [],
      decisions,
      actions,
      signatures: [],
      status: "Planned"
    };

    onSubmit(reviewData);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-6 px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={onCancel}
              className="p-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar ao Painel de Controle
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Nova Análise Crítica pela Direção</h1>
              <p className="text-muted-foreground">Conforme requisitos da ISO 9001:2015</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto bg-white">
          {/* Informações Básicas */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Data da Análise</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !date && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "dd/MM/yyyy") : "Selecionar data"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-white" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(date) => date && setDate(date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Participantes */}
              <div>
                <Label>Participantes</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                  <Input
                    placeholder="Nome"
                    value={newParticipant.name}
                    onChange={(e) => setNewParticipant({...newParticipant, name: e.target.value})}
                  />
                  <Input
                    placeholder="Email"
                    value={newParticipant.email}
                    onChange={(e) => setNewParticipant({...newParticipant, email: e.target.value})}
                  />
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Cargo"
                      value={newParticipant.role}
                      onChange={(e) => setNewParticipant({...newParticipant, role: e.target.value})}
                    />
                    <Button type="button" onClick={addParticipant}>+</Button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {participants.map((participant) => (
                    <Badge key={participant.id} variant="secondary" className="cursor-pointer" onClick={() => removeParticipant(participant.id)}>
                      {participant.name} ({participant.role}) ×
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status das Ações Anteriores */}
          <Card>
            <CardHeader>
              <CardTitle>Status das Ações da Análise Anterior</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Descreva o status das ações da análise crítica anterior..."
                value={previousActionsText}
                onChange={(e) => setPreviousActionsText(e.target.value)}
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Contexto da Organização */}
          <Card>
            <CardHeader>
              <CardTitle>Contexto da Organização</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="internal-issues">Questões Internas</Label>
                <Textarea
                  id="internal-issues"
                  placeholder="Questões internas relevantes para o sistema de gestão..."
                  value={internalIssues}
                  onChange={(e) => setInternalIssues(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="external-issues">Questões Externas</Label>
                <Textarea
                  id="external-issues"
                  placeholder="Questões externas relevantes para o sistema de gestão..."
                  value={externalIssues}
                  onChange={(e) => setExternalIssues(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Feedback do Cliente */}
          <Card>
            <CardHeader>
              <CardTitle>Feedback do Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customer-score">Pontuação de Satisfação (0-10)</Label>
                  <Input
                    id="customer-score"
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={customerScore}
                    onChange={(e) => setCustomerScore(Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="customer-comments">Comentários dos Clientes</Label>
                <Textarea
                  id="customer-comments"
                  placeholder="Resumo dos feedbacks e comentários dos clientes..."
                  value={customerComments}
                  onChange={(e) => setCustomerComments(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Desempenho dos Processos */}
          <Card>
            <CardHeader>
              <CardTitle>Desempenho dos Processos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {processPerformance.map((perf, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <Input
                    placeholder="Nome do Processo"
                    value={perf.process}
                    onChange={(e) => updateProcessPerformance(index, 'process', e.target.value)}
                  />
                  <Input
                    placeholder="KPI Atual"
                    type="number"
                    value={perf.kpi}
                    onChange={(e) => updateProcessPerformance(index, 'kpi', Number(e.target.value))}
                  />
                  <Input
                    placeholder="Meta"
                    type="number"
                    value={perf.target}
                    onChange={(e) => updateProcessPerformance(index, 'target', Number(e.target.value))}
                  />
                  <Button 
                    type="button" 
                    variant="destructive" 
                    onClick={() => setProcessPerformance(processPerformance.filter((_, i) => i !== index))}
                  >
                    Remover
                  </Button>
                </div>
              ))}
              <Button type="button" onClick={addProcessPerformance}>Adicionar Processo</Button>
            </CardContent>
          </Card>

          {/* Conformidade do Produto */}
          <Card>
            <CardHeader>
              <CardTitle>Conformidade do Produto/Serviço</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="product-score">Índice de Conformidade (%)</Label>
                  <Input
                    id="product-score"
                    type="number"
                    min="0"
                    max="100"
                    value={productConformityScore}
                    onChange={(e) => setProductConformityScore(Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="product-comments">Comentários</Label>
                <Textarea
                  id="product-comments"
                  placeholder="Observações sobre a conformidade dos produtos/serviços..."
                  value={productConformityComments}
                  onChange={(e) => setProductConformityComments(e.target.value)}
                  rows={3}
                />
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
                <Label htmlFor="quality-policy">Revisão da Política da Qualidade</Label>
                <Textarea
                  id="quality-policy"
                  placeholder="Avaliação da adequação da política da qualidade..."
                  value={qualityPolicyReview}
                  onChange={(e) => setQualityPolicyReview(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="quality-objectives">Revisão dos Objetivos da Qualidade</Label>
                <Textarea
                  id="quality-objectives"
                  placeholder="Avaliação do atingimento dos objetivos da qualidade..."
                  value={qualityObjectivesReview}
                  onChange={(e) => setQualityObjectivesReview(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Decisões */}
          <Card>
            <CardHeader>
              <CardTitle>Decisões da Análise Crítica</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Principais decisões tomadas durante a análise crítica..."
                value={decisions}
                onChange={(e) => setDecisions(e.target.value)}
                rows={4}
              />
            </CardContent>
          </Card>

          {/* Ações */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Resultantes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {actions.map((action, index) => (
                <div key={index} className="border p-4 rounded-lg space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Descrição da Ação</Label>
                      <Textarea
                        value={action.description}
                        onChange={(e) => updateAction(index, 'description', e.target.value)}
                        placeholder="Descreva a ação a ser implementada..."
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label>Responsável</Label>
                      <Input
                        value={action.responsible.name}
                        onChange={(e) => updateAction(index, 'responsible', { ...action.responsible, name: e.target.value })}
                        placeholder="Nome do responsável"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label>Prazo</Label>
                      <Input
                        type="date"
                        value={action.deadline.toISOString().split('T')[0]}
                        onChange={(e) => updateAction(index, 'deadline', new Date(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>Prioridade</Label>
                      <Select
                        value={action.priority}
                        onValueChange={(value: Priority) => updateAction(index, 'priority', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="High">Alta</SelectItem>
                          <SelectItem value="Medium">Média</SelectItem>
                          <SelectItem value="Low">Baixa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Recursos</Label>
                      <Input
                        value={action.resources}
                        onChange={(e) => updateAction(index, 'resources', e.target.value)}
                        placeholder="Recursos necessários"
                      />
                    </div>
                  </div>
                  <Button 
                    type="button" 
                    variant="destructive" 
                    onClick={() => setActions(actions.filter((_, i) => i !== index))}
                  >
                    Remover Ação
                  </Button>
                </div>
              ))}
              <Button type="button" onClick={addAction}>Adicionar Ação</Button>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4 pb-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              <Save className="mr-2 h-4 w-4" />
              {isLoading ? "Salvando..." : "Salvar Análise Crítica"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
