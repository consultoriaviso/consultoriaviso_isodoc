
import { useState, useCallback, useMemo } from "react";
import { CustomerRequirement, RequirementStatus, Feasibility } from "@/types/customer-requirement";
import { toast } from "sonner";

// This would normally come from the database/API
const mockUsers = [
  { id: "user1", name: "João Silva", email: "joao@example.com", role: "admin", active: true, created_at: "2023-01-01", updated_at: "2023-01-01" },
  { id: "user2", name: "Maria Oliveira", email: "maria@example.com", role: "editor", active: true, created_at: "2023-01-01", updated_at: "2023-01-01" },
  { id: "user3", name: "Carlos Santos", email: "carlos@example.com", role: "viewer", active: true, created_at: "2023-01-01", updated_at: "2023-01-01" },
];

// Mock client data
const mockClients = [
  { id: "client1", name: "Cliente A" },
  { id: "client2", name: "Cliente B" },
  { id: "client3", name: "Cliente C" },
];

// Initial mock data
const initialRequirements: CustomerRequirement[] = [
  {
    id: "req-001",
    code: "REQ-001",
    clientId: "client1",
    title: "Sistema de controle de qualidade",
    description: "Desenvolvimento de um sistema para automação do controle de qualidade da linha de produção",
    aiSummary: "Sistema para automatizar controle de qualidade na produção",
    proposerId: "user1",
    productService: "Software de gestão",
    requirements: "O sistema deve permitir o registro e monitoramento de não-conformidades, gerar relatórios e alertas automáticos",
    deadline: "2023-12-31",
    feasibility: {
      isFeasible: true,
      notes: "Projeto viável com os recursos atuais"
    },
    resources: "Equipe de desenvolvimento e consultoria em qualidade",
    status: "Approved",
    reviewDate: "2023-08-15",
    reviewerId: "user2",
    documents: ["doc-001", "doc-002"],
    relatedRisks: ["risk-001"],
    indicators: ["ind-001", "ind-002"],
    createdAt: "2023-07-10",
    updatedAt: "2023-08-15"
  },
  {
    id: "req-002",
    code: "REQ-002",
    clientId: "client2",
    title: "Revisão da política de segurança",
    description: "Atualização da política de segurança para atender aos novos requisitos regulatórios",
    aiSummary: "",
    proposerId: "user2",
    productService: "Consultoria",
    requirements: "Análise da legislação atual, revisão da documentação existente e treinamento da equipe",
    deadline: "2023-11-15",
    feasibility: {
      isFeasible: null,
      notes: ""
    },
    resources: "",
    status: "Draft",
    documents: [],
    relatedRisks: [],
    indicators: [],
    createdAt: "2023-10-01",
    updatedAt: "2023-10-01"
  }
];

export const useCustomerRequirements = () => {
  const [requirements, setRequirements] = useState<CustomerRequirement[]>(initialRequirements);
  const [isLoading, setIsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [clientFilter, setClientFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const getRequirements = useCallback(async (filters = {}) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      setTimeout(() => {
        // Apply filters if needed
        setRequirements(initialRequirements);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error("Error fetching requirements:", error);
      toast.error("Erro ao carregar requisitos");
      setIsLoading(false);
    }
  }, []);

  const getRequirementById = useCallback((id: string) => {
    return requirements.find(req => req.id === id) || null;
  }, [requirements]);

  const searchRequirements = useCallback(() => {
    // Apply filters to requirements
    let filtered = [...requirements];
    
    if (statusFilter !== "all") {
      filtered = filtered.filter(req => req.status === statusFilter);
    }
    
    if (clientFilter !== "all") {
      filtered = filtered.filter(req => req.clientId === clientFilter);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(req => 
        req.title.toLowerCase().includes(term) || 
        req.code.toLowerCase().includes(term) || 
        req.description.toLowerCase().includes(term)
      );
    }
    
    return filtered;
  }, [requirements, statusFilter, clientFilter, searchTerm]);

  const filteredRequirements = useMemo(() => {
    return searchRequirements();
  }, [searchRequirements]);

  const createRequirement = useCallback(async (data: Partial<CustomerRequirement>) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      const newRequirement: CustomerRequirement = {
        id: `req-${Math.floor(Math.random() * 1000)}`,
        code: `REQ-${Math.floor(Math.random() * 1000)}`,
        clientId: data.clientId || "",
        title: data.title || "",
        description: data.description || "",
        aiSummary: data.aiSummary || "",
        proposerId: "user1", // Current user in a real app
        productService: data.productService || "",
        requirements: data.requirements || "",
        deadline: data.deadline || "",
        feasibility: data.feasibility || { isFeasible: null, notes: "" },
        resources: data.resources || "",
        status: data.status as RequirementStatus || "Draft",
        documents: data.documents || [],
        relatedRisks: data.relatedRisks || [],
        indicators: data.indicators || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setRequirements(prev => [...prev, newRequirement]);
      setIsLoading(false);
      return newRequirement;
    } catch (error) {
      console.error("Error creating requirement:", error);
      toast.error("Erro ao criar requisito");
      setIsLoading(false);
      throw error;
    }
  }, []);

  const updateRequirement = useCallback(async (updatedReq: CustomerRequirement) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setRequirements(prev => prev.map(req => 
        req.id === updatedReq.id 
          ? { ...updatedReq, updatedAt: new Date().toISOString() } 
          : req
      ));
      setIsLoading(false);
      return updatedReq;
    } catch (error) {
      console.error("Error updating requirement:", error);
      toast.error("Erro ao atualizar requisito");
      setIsLoading(false);
      throw error;
    }
  }, []);

  const reviewRequirement = useCallback(async (requirementId: string, isFeasible: boolean, notes: string) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const updatedRequirements = requirements.map(req => {
        if (req.id === requirementId) {
          return {
            ...req,
            feasibility: {
              isFeasible,
              notes
            },
            reviewerId: "user1", // Current user in a real app
            reviewDate: new Date().toISOString(),
            status: isFeasible ? "Approved" as RequirementStatus : "Rejected" as RequirementStatus,
            updatedAt: new Date().toISOString()
          };
        }
        return req;
      });
      
      setRequirements(updatedRequirements);
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error("Error reviewing requirement:", error);
      toast.error("Erro ao revisar requisito");
      setIsLoading(false);
      throw error;
    }
  }, [requirements]);

  const markDelivered = useCallback(async (requirementId: string) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const updatedRequirements = requirements.map(req => {
        if (req.id === requirementId) {
          return {
            ...req,
            status: "Delivered" as RequirementStatus,
            updatedAt: new Date().toISOString()
          };
        }
        return req;
      });
      
      setRequirements(updatedRequirements);
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error("Error marking requirement as delivered:", error);
      toast.error("Erro ao marcar requisito como entregue");
      setIsLoading(false);
      throw error;
    }
  }, [requirements]);

  const deleteRequirement = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setRequirements(prev => prev.filter(req => req.id !== id));
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error("Error deleting requirement:", error);
      toast.error("Erro ao excluir requisito");
      setIsLoading(false);
      throw error;
    }
  }, []);

  const getStats = useCallback(() => {
    const totalRequirements = requirements.length;
    const pendingReviews = requirements.filter(req => req.status === "UnderReview").length;
    const overdueRequirements = requirements.filter(req => {
      return new Date(req.deadline) < new Date() && req.status !== "Delivered" && req.status !== "Rejected";
    }).length;
    
    const approvedRequirements = requirements.filter(req => req.status === "Approved" || req.status === "Delivered").length;
    const reviewedRequirements = requirements.filter(req => req.status === "Approved" || req.status === "Rejected" || req.status === "Delivered").length;
    const approvalRate = reviewedRequirements > 0 ? (approvedRequirements / reviewedRequirements) * 100 : 0;
    
    // Calculate average review time
    let totalReviewDays = 0;
    let reviewedCount = 0;
    
    requirements.forEach(req => {
      if (req.reviewDate && req.createdAt) {
        const reviewDate = new Date(req.reviewDate);
        const createdDate = new Date(req.createdAt);
        const diffTime = Math.abs(reviewDate.getTime() - createdDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        totalReviewDays += diffDays;
        reviewedCount++;
      }
    });
    
    const avgReviewTime = reviewedCount > 0 ? totalReviewDays / reviewedCount : 0;
    
    return {
      totalRequirements,
      pendingReviews,
      overdueRequirements,
      approvalRate,
      avgReviewTime
    };
  }, [requirements]);
  
  const getClientName = useCallback((clientId: string) => {
    const client = mockClients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente desconhecido';
  }, []);
  
  const getStatusLabel = useCallback((status: RequirementStatus) => {
    switch (status) {
      case 'Draft': return 'Rascunho';
      case 'UnderReview': return 'Em Revisão';
      case 'Approved': return 'Aprovado';
      case 'Rejected': return 'Rejeitado';
      case 'Delivered': return 'Entregue';
      default: return status;
    }
  }, []);
  
  const getStatusColor = useCallback((status: RequirementStatus) => {
    switch (status) {
      case 'Draft': return 'bg-gray-200 text-gray-800';
      case 'UnderReview': return 'bg-blue-200 text-blue-800';
      case 'Approved': return 'bg-green-200 text-green-800';
      case 'Rejected': return 'bg-red-200 text-red-800';
      case 'Delivered': return 'bg-purple-200 text-purple-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  }, []);
  
  const getChartData = useCallback(() => {
    // Status distribution
    const statusCounts = {
      Draft: requirements.filter(req => req.status === 'Draft').length,
      UnderReview: requirements.filter(req => req.status === 'UnderReview').length,
      Approved: requirements.filter(req => req.status === 'Approved').length,
      Rejected: requirements.filter(req => req.status === 'Rejected').length,
      Delivered: requirements.filter(req => req.status === 'Delivered').length,
    };
    
    const statusDistribution = {
      labels: ['Rascunho', 'Em Revisão', 'Aprovado', 'Rejeitado', 'Entregue'],
      datasets: [{
        data: [
          statusCounts.Draft,
          statusCounts.UnderReview,
          statusCounts.Approved,
          statusCounts.Rejected,
          statusCounts.Delivered
        ],
        backgroundColor: [
          '#94a3b8', // gray
          '#60a5fa', // blue
          '#4ade80', // green
          '#f87171', // red
          '#c084fc', // purple
        ]
      }]
    };
    
    // Feasibility analysis
    const feasibilityCounts = {
      viable: requirements.filter(req => req.feasibility.isFeasible === true).length,
      notViable: requirements.filter(req => req.feasibility.isFeasible === false).length,
      notReviewed: requirements.filter(req => req.feasibility.isFeasible === null).length
    };
    
    const feasibilityAnalysis = {
      labels: ['Viável', 'Não Viável', 'Não Avaliado'],
      datasets: [{
        label: 'Requisitos',
        data: [
          feasibilityCounts.viable,
          feasibilityCounts.notViable,
          feasibilityCounts.notReviewed
        ],
        backgroundColor: [
          '#4ade80', // green
          '#f87171', // red
          '#94a3b8', // gray
        ]
      }]
    };
    
    return {
      statusDistribution,
      feasibilityAnalysis
    };
  }, [requirements]);

  return {
    requirements,
    filteredRequirements,
    isLoading,
    statusFilter,
    setStatusFilter,
    clientFilter,
    setClientFilter,
    searchTerm,
    setSearchTerm,
    mockClients,
    mockUsers,
    getRequirements,
    getRequirementById,
    searchRequirements,
    createRequirement,
    updateRequirement,
    reviewRequirement,
    markDelivered,
    deleteRequirement,
    getStats,
    getClientName,
    getStatusLabel,
    getStatusColor,
    getChartData
  };
};
