import { useState, useEffect } from "react";
import { ManagementReview, DashboardStats, ReviewFilters, ReviewStatus, ActionStatus, Priority, ImprovementOpportunity, Action } from "@/types/management-review";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useManagementReview = () => {
  const [reviews, setReviews] = useState<ManagementReview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setIsLoading(true);
    setError("");
    try {
      // Simulando dados até implementar tabelas no Supabase
      const mockReviews: ManagementReview[] = [
        {
          id: "1",
          date: new Date("2024-01-15"),
          participants: [
            { id: "1", name: "João Silva", email: "joao@empresa.com", role: "Diretor" },
            { id: "2", name: "Maria Santos", email: "maria@empresa.com", role: "Gerente de Qualidade" }
          ],
          previousActionsStatus: {
            text: "Das 12 ações da análise anterior, 10 foram concluídas no prazo",
            attachments: [],
            aiSummary: "Efetividade de 83% nas ações implementadas"
          },
          context: {
            internalIssues: "Necessidade de melhorar comunicação interna",
            externalIssues: "Mudanças regulamentares no setor",
            attachments: [],
            aiSummary: "Contexto organizacional estável com oportunidades de melhoria"
          },
          customerFeedback: {
            score: 8.5,
            comments: "Clientes satisfeitos com qualidade dos produtos",
            aiSentiment: "Positivo"
          },
          processPerformance: [
            { process: "Produção", kpi: 95, target: 98 },
            { process: "Vendas", kpi: 102, target: 100 }
          ],
          productConformity: {
            score: 97,
            comments: "Baixo índice de produtos não conformes"
          },
          nonConformities: ["NC-001: Falta de calibração em equipamento X", "NC-002: Documentação desatualizada"],
          monitoringResults: {
            data: 95.5,
            chart: null
          },
          auditResults: ["Auditoria interna: 2 oportunidades de melhoria identificadas"],
          supplierPerformance: [
            { supplierId: "1", supplierName: "Fornecedor A", score: 8.8 }
          ],
          resourceAdequacy: {
            text: "Recursos humanos e materiais adequados",
            rating: "Adequate",
            calibrationStatus: "Equipamentos calibrados conforme cronograma"
          },
          riskActionsEffectiveness: [
            { riskId: "1", riskDescription: "Risco de atraso na entrega", effectiveness: "Effective" }
          ],
          qualityPolicyReview: "Política da qualidade mantida sem alterações",
          qualityObjectivesReview: "Objetivos da qualidade atingidos em 90%",
          improvementOpportunities: [
            { id: "1", description: "Automatizar processo de inspeção", priority: "High", aiSuggested: true }
          ],
          decisions: "Implementar sistema de gestão eletrônica de documentos",
          actions: [
            {
              id: "1",
              description: "Implementar novo sistema de controle",
              responsible: { id: "1", name: "João Silva", email: "joao@empresa.com" },
              deadline: new Date("2024-04-15"),
              resources: "R$ 50.000",
              effectivenessIndicator: "Redução de 20% no tempo de processo",
              priority: "High",
              status: "InProgress",
              evidence: []
            }
          ],
          signatures: [],
          status: "Completed",
          createdAt: new Date("2024-01-15"),
          updatedAt: new Date("2024-01-15")
        }
      ];

      setReviews(mockReviews);
    } catch (err: any) {
      console.error("Error fetching reviews:", err);
      setError(err.message || "Erro ao buscar análises críticas");
      toast.error("Erro ao carregar análises críticas");
    } finally {
      setIsLoading(false);
    }
  };

  const createReview = async (reviewData: Omit<ManagementReview, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsLoading(true);
    try {
      const newReview: ManagementReview = {
        ...reviewData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setReviews(prev => [newReview, ...prev]);
      toast.success("Análise crítica criada com sucesso!");
      return newReview;
    } catch (err: any) {
      console.error("Error creating review:", err);
      toast.error("Erro ao criar análise crítica");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateReview = async (id: string, reviewData: Partial<ManagementReview>) => {
    setIsLoading(true);
    try {
      setReviews(prev => prev.map(review => 
        review.id === id 
          ? { ...review, ...reviewData, updatedAt: new Date() }
          : review
      ));
      toast.success("Análise crítica atualizada com sucesso!");
    } catch (err: any) {
      console.error("Error updating review:", err);
      toast.error("Erro ao atualizar análise crítica");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteReview = async (id: string) => {
    setIsLoading(true);
    try {
      setReviews(prev => prev.filter(review => review.id !== id));
      toast.success("Análise crítica excluída com sucesso!");
    } catch (err: any) {
      console.error("Error deleting review:", err);
      toast.error("Erro ao excluir análise crítica");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const getStats = (): DashboardStats => {
    const currentYear = new Date().getFullYear();
    const currentYearReviews = reviews.filter(r => r.date.getFullYear() === currentYear);
    
    const totalActions = reviews.flatMap(r => r.actions);
    const pendingActions = totalActions.filter(a => a.status !== "Completed").length;
    
    const completedOnTime = totalActions.filter(a => 
      a.status === "Completed" && new Date() <= a.deadline
    ).length;
    
    const onTimePercentage = totalActions.length > 0 
      ? Math.round((completedOnTime / totalActions.length) * 100) 
      : 0;

    return {
      totalReviewsThisYear: currentYearReviews.length,
      pendingActions,
      onTimeCompletionPercentage: onTimePercentage,
      avgResolutionTimeDays: 15 // Simulado
    };
  };

  const filterReviews = (filters: ReviewFilters) => {
    return reviews.filter(review => {
      if (filters.status && review.status !== filters.status) return false;
      if (filters.periodStart && review.date < filters.periodStart) return false;
      if (filters.periodEnd && review.date > filters.periodEnd) return false;
      return true;
    });
  };

  return {
    reviews,
    isLoading,
    error,
    fetchReviews,
    createReview,
    updateReview,
    deleteReview,
    getStats,
    filterReviews
  };
};
