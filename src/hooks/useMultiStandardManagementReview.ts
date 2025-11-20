import { useState, useEffect } from "react";
import { MultiStandardManagementReview, ISOStandard, IntegrationConfig } from "@/types/multi-standard-management-review";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useMultiStandardManagementReview = () => {
  const [reviews, setReviews] = useState<MultiStandardManagementReview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setIsLoading(true);
    setError("");
    try {
      // Mock data until migration is applied
      const mockReviews: MultiStandardManagementReview[] = [
        {
          id: "1",
          date: new Date(),
          applicableStandards: ['ISO_9001'] as ISOStandard[],
          systemType: 'specific' as const,
          integrationSettings: {},
          integrationConfigs: [],
          integrationData: [],
          contextByStandard: {},
          
          participants: [],
          previousActionsStatus: { text: '', attachments: [], aiSummary: '' },
          context: { 
            internalIssues: '', 
            externalIssues: '', 
            attachments: [], 
            aiSummary: '' 
          },
          customerFeedback: { 
            score: 0, 
            comments: '', 
            aiSentiment: '' 
          },
          processPerformance: [],
          productConformity: { 
            score: 0, 
            comments: '' 
          },
          nonConformities: [],
          monitoringResults: { data: 0, chart: null },
          auditResults: [],
          supplierPerformance: [],
          resourceAdequacy: { text: '', rating: 'Adequate', calibrationStatus: '' },
          riskActionsEffectiveness: [],
          qualityPolicyReview: '',
          qualityObjectivesReview: '',
          improvementOpportunities: [],
          decisions: '',
          actions: [],
          signatures: [],
          status: 'Planned',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      setReviews(mockReviews);
    } catch (err: any) {
      console.error("Error fetching multi-standard reviews:", err);
      setError(err.message || "Erro ao buscar análises críticas");
      toast.error("Erro ao carregar análises críticas");
    } finally {
      setIsLoading(false);
    }
  };

  const createMultiStandardReview = async (
    reviewData: Omit<MultiStandardManagementReview, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    setIsLoading(true);
    try {
      // Mock creation
      const newReview: MultiStandardManagementReview = {
        ...reviewData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setReviews(prev => [newReview, ...prev]);
      toast.success("Análise crítica multi-norma criada com sucesso!");
      return newReview;
    } catch (err: any) {
      console.error("Error creating multi-standard review:", err);
      toast.error("Erro ao criar análise crítica");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const configureIntegration = async (
    reviewId: string, 
    configs: Omit<IntegrationConfig, 'id' | 'reviewId'>[]
  ) => {
    try {
      toast.success("Configurações de integração salvas!");
    } catch (err: any) {
      console.error("Error configuring integration:", err);
      toast.error("Erro ao configurar integrações");
      throw err;
    }
  };

  const getReviewsByStandard = (standard: ISOStandard) => {
    return reviews.filter(review => 
      review.applicableStandards.includes(standard)
    );
  };

  const getIntegratedReviews = () => {
    return reviews.filter(review => review.systemType === 'integrated');
  };

  return {
    reviews,
    isLoading,
    error,
    fetchReviews,
    createMultiStandardReview,
    configureIntegration,
    getReviewsByStandard,
    getIntegratedReviews
  };
};