
import { useState } from "react";
import { useHuggingFaceAI } from "@/hooks/useHuggingFaceAI";
import { ChangeRequest, ChangeStatus, ChangeFilters } from "@/types/change-management";
import { toast } from "sonner";

// Mock data for development
const MOCK_CHANGES: ChangeRequest[] = [];

export const useChangeManagement = () => {
  const [changes, setChanges] = useState<ChangeRequest[]>(MOCK_CHANGES);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { summarizeText, isLoading: isAILoading } = useHuggingFaceAI();

  const generateUniqueId = () => {
    return Math.random().toString(36).substring(2, 11);
  };

  const generateCode = (prefix: string) => {
    const num = changes.length + 1;
    return `${prefix} ${num.toString().padStart(2, '0')}`;
  };

  const createChange = async (data: Partial<ChangeRequest>): Promise<string> => {
    setIsLoading(true);
    try {
      const now = new Date();
      const id = generateUniqueId();
      const newChange: ChangeRequest = {
        id,
        code: data.code || generateCode("FQ"),
        title: data.title || "",
        proposer: data.proposer || "",
        proposerName: typeof data.proposer === 'object' ? data.proposer.name : "",
        createdDate: now,
        description: data.description || "",
        aiSummary: data.aiSummary || "",
        reason: data.reason || "",
        intendedOutcome: data.intendedOutcome || "",
        estimatedTime: data.estimatedTime || { value: 1, unit: 'Days' },
        resources: data.resources || "",
        estimatedCosts: data.estimatedCosts || 0,
        stakeholdersImpact: data.stakeholdersImpact || "",
        operationalImpact: data.operationalImpact || "",
        risks: data.risks || [],
        actionPlan: data.actionPlan || "",
        status: "Draft",
        approvers: data.approvers || [],
        history: [{ 
          date: now, 
          status: "Draft", 
          user: data.proposer || "", 
          userName: typeof data.proposer === 'object' ? data.proposer.name : "",
          notes: "Mudança criada" 
        }],
        createdAt: now,
        updatedAt: now
      };
      
      // In a real app, this would be an API call
      setChanges(prev => [...prev, newChange]);
      toast.success("Mudança criada com sucesso");
      return id;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao criar mudança";
      setError(errorMessage);
      toast.error(errorMessage);
      return "";
    } finally {
      setIsLoading(false);
    }
  };

  const saveChange = async (id: string, data: Partial<ChangeRequest>): Promise<boolean> => {
    setIsLoading(true);
    try {
      const now = new Date();
      
      setChanges(prev => {
        const index = prev.findIndex(c => c.id === id);
        if (index === -1) {
          // Create new change if not found
          const newId = createChange(data);
          return prev;
        }
        
        // Update existing change
        const updated = [...prev];
        const current = updated[index];
        
        updated[index] = {
          ...current,
          ...data,
          status: data.status || "Pending",
          updatedAt: now,
          history: [
            ...current.history,
            {
              date: now,
              status: data.status || "Pending",
              user: current.proposer,
              userName: current.proposerName,
              notes: "Mudança atualizada"
            }
          ]
        };
        return updated;
      });
      
      toast.success("Mudança salva com sucesso");
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao salvar mudança";
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const approveChange = async (id: string, approverId: string, approved: boolean): Promise<boolean> => {
    setIsLoading(true);
    try {
      const now = new Date();
      
      setChanges(prev => {
        const index = prev.findIndex(c => c.id === id);
        if (index === -1) return prev;
        
        const updated = [...prev];
        const current = updated[index];
        
        // Find approver
        const approverIndex = current.approvers.findIndex(a => 
          (typeof a.user === 'object' ? a.user.id : a.user) === approverId
        );
        
        if (approverIndex === -1) return prev;
        
        const updatedApprovers = [...current.approvers];
        updatedApprovers[approverIndex] = {
          ...updatedApprovers[approverIndex],
          approved,
          date: now
        };
        
        // Check if all approved or any rejected
        let newStatus: ChangeStatus = current.status;
        let notes = "";
        
        if (updatedApprovers.every(a => a.approved)) {
          newStatus = "Approved";
          notes = "Mudança aprovada por todos os aprovadores";
        } else if (updatedApprovers.some(a => a.approved === false)) {
          newStatus = "Rejected";
          notes = "Mudança rejeitada";
        }
        
        updated[index] = {
          ...current,
          approvers: updatedApprovers,
          status: newStatus,
          approvalDate: newStatus === "Approved" ? now : current.approvalDate,
          updatedAt: now,
          history: [
            ...current.history,
            {
              date: now,
              status: newStatus,
              user: approverId,
              userName: "",
              notes
            }
          ]
        };
        
        return updated;
      });
      
      toast.success(approved ? "Mudança aprovada" : "Mudança rejeitada");
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao processar aprovação";
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const closeChange = async (id: string, closure: any): Promise<boolean> => {
    setIsLoading(true);
    try {
      const now = new Date();
      
      setChanges(prev => {
        const index = prev.findIndex(c => c.id === id);
        if (index === -1) return prev;
        
        const updated = [...prev];
        const current = updated[index];
        
        const newStatus: ChangeStatus = closure.actionsImplemented ? "Implemented" : "Rejected";
        
        updated[index] = {
          ...current,
          status: newStatus,
          closure,
          implementationDate: now,
          updatedAt: now,
          history: [
            ...current.history,
            {
              date: now,
              status: newStatus,
              user: current.proposer,
              userName: current.proposerName,
              notes: `Mudança encerrada: ${closure.details || ""}`
            }
          ]
        };
        
        return updated;
      });
      
      toast.success("Mudança encerrada com sucesso");
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao encerrar mudança";
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const generateAISummary = async (id: string, text: string): Promise<string> => {
    try {
      const summary = await summarizeText(text);
      
      if (id) {
        setChanges(prev => {
          const index = prev.findIndex(c => c.id === id);
          if (index === -1) return prev;
          
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            aiSummary: summary
          };
          
          return updated;
        });
      }
      
      return summary;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao gerar resumo com IA";
      setError(errorMessage);
      toast.error(errorMessage);
      return "Erro ao processar com IA";
    }
  };

  const clearAISummary = (id: string) => {
    setChanges(prev => {
      const index = prev.findIndex(c => c.id === id);
      if (index === -1) return prev;
      
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        aiSummary: ""
      };
      
      return updated;
    });
  };

  const getChange = (id: string): ChangeRequest | undefined => {
    return changes.find(c => c.id === id);
  };

  const searchChanges = (filters: ChangeFilters = {}): ChangeRequest[] => {
    let filteredChanges = [...changes];
    
    if (filters.searchTerm) {
      const searchTermLower = filters.searchTerm.toLowerCase();
      filteredChanges = filteredChanges.filter(c => 
        c.title.toLowerCase().includes(searchTermLower) || 
        (typeof c.proposer === 'object' ? 
          c.proposer.name?.toLowerCase().includes(searchTermLower) : 
          c.proposerName?.toLowerCase().includes(searchTermLower))
      );
    }
    
    if (filters.status) {
      filteredChanges = filteredChanges.filter(c => c.status === filters.status);
    }
    
    if (filters.createdDateStart) {
      const start = new Date(filters.createdDateStart);
      filteredChanges = filteredChanges.filter(c => new Date(c.createdDate) >= start);
    }
    
    if (filters.createdDateEnd) {
      const end = new Date(filters.createdDateEnd);
      filteredChanges = filteredChanges.filter(c => new Date(c.createdDate) <= end);
    }
    
    // Sort by created date (most recent first)
    return filteredChanges.sort((a, b) => 
      new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
    );
  };

  const getStatusDistribution = () => {
    const counts = {
      Draft: 0,
      Pending: 0,
      InProgress: 0,
      Approved: 0,
      Implemented: 0,
      Rejected: 0
    };
    
    changes.forEach(c => {
      counts[c.status] += 1;
    });
    
    return Object.entries(counts).map(([status, count]) => ({
      name: status,
      value: count
    }));
  };

  const getStats = () => {
    const now = new Date();
    const totalChanges = changes.length;
    const pendingApprovals = changes.filter(c => c.status === "Pending").length;
    const overdueChanges = changes.filter(c => {
      if (c.status === "InProgress" && c.estimatedTime) {
        const implementation = new Date(c.approvalDate || c.createdDate);
        const dueDate = new Date(implementation);
        
        switch (c.estimatedTime.unit) {
          case 'Days':
            dueDate.setDate(dueDate.getDate() + c.estimatedTime.value);
            break;
          case 'Weeks':
            dueDate.setDate(dueDate.getDate() + (c.estimatedTime.value * 7));
            break;
          case 'Months':
            dueDate.setMonth(dueDate.getMonth() + c.estimatedTime.value);
            break;
        }
        
        return now > dueDate;
      }
      return false;
    }).length;
    
    const implementedChanges = changes.filter(c => c.status === "Implemented").length;
    const successRate = totalChanges > 0 ? (implementedChanges / totalChanges) * 100 : 0;
    
    // Calculate average approval time (in days)
    let totalApprovalDays = 0;
    let approvedCount = 0;
    
    changes.forEach(c => {
      if (c.status === "Approved" || c.status === "Implemented") {
        const createdDate = new Date(c.createdDate);
        const approvalDate = new Date(c.approvalDate || c.updatedAt);
        const days = Math.round((approvalDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
        totalApprovalDays += days;
        approvedCount++;
      }
    });
    
    const avgApprovalTime = approvedCount > 0 ? totalApprovalDays / approvedCount : 0;
    
    return {
      totalChanges,
      pendingApprovals,
      overdueChanges,
      successRate,
      avgApprovalTime
    };
  };

  return {
    changes,
    isLoading,
    isAILoading,
    error,
    createChange,
    saveChange,
    approveChange,
    closeChange,
    generateAISummary,
    clearAISummary,
    getChange,
    searchChanges,
    getStatusDistribution,
    getStats,
    generateCode
  };
};
