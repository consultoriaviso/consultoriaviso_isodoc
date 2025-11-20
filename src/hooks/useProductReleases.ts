
import { useState, useCallback } from "react";
import { ProductRelease, ReleaseStatus, VerificationResults } from "@/types/product-release";
import { toast } from "sonner";

// Initial mock data
const initialReleases: ProductRelease[] = [
  {
    id: "rel-001",
    code: "REL-001",
    requirementId: "req-001",
    processId: "proc-001",
    title: "Liberação de Lote #123",
    description: "Liberação do lote de produção #123 de componentes eletrônicos",
    aiSummary: "Liberação de lote de componentes eletrônicos",
    responsibleId: "user1",
    productService: "Componentes eletrônicos",
    acceptanceCriteria: "Teste de funcionamento em 100% das peças, inspeção visual e testes de resistência",
    verificationResults: {
      isCompliant: true,
      notes: "Todos os testes passaram com sucesso",
      evidence: ["evidence-001.jpg", "evidence-002.pdf"]
    },
    releaseDate: "2023-11-15",
    status: "Released",
    equipmentIds: ["equip-001", "equip-002"],
    relatedNCs: [],
    documents: ["doc-001", "doc-003"],
    createdAt: "2023-11-10",
    updatedAt: "2023-11-15"
  },
  {
    id: "rel-002",
    code: "REL-002",
    requirementId: "req-002",
    processId: "proc-002",
    title: "Liberação de Software v2.0",
    description: "Liberação da versão 2.0 do software de gestão de qualidade",
    aiSummary: "",
    responsibleId: "user2",
    productService: "Software de gestão",
    acceptanceCriteria: "Testes de integração, testes de unidade e validação de requisitos",
    verificationResults: {
      isCompliant: null,
      notes: "",
      evidence: []
    },
    releaseDate: undefined,
    status: "UnderVerification",
    equipmentIds: [],
    relatedNCs: [],
    documents: ["doc-004"],
    createdAt: "2023-11-20",
    updatedAt: "2023-11-20"
  }
];

export const useProductReleases = () => {
  const [releases, setReleases] = useState<ProductRelease[]>(initialReleases);
  const [isLoading, setIsLoading] = useState(false);

  const getReleases = useCallback(async (filters = {}) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      setTimeout(() => {
        // Apply filters if needed
        setReleases(initialReleases);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error("Error fetching releases:", error);
      toast.error("Erro ao carregar liberações");
      setIsLoading(false);
    }
  }, []);

  const getReleaseById = useCallback((id: string) => {
    return releases.find(rel => rel.id === id) || null;
  }, [releases]);

  const createRelease = useCallback(async (data: Partial<ProductRelease>) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      const newRelease: ProductRelease = {
        id: `rel-${Math.floor(Math.random() * 1000)}`,
        code: `REL-${Math.floor(Math.random() * 1000)}`,
        requirementId: data.requirementId || "",
        processId: data.processId || "",
        title: data.title || "",
        description: data.description || "",
        aiSummary: data.aiSummary || "",
        responsibleId: data.responsibleId || "user1", // Current user in a real app
        productService: data.productService || "",
        acceptanceCriteria: data.acceptanceCriteria || "",
        verificationResults: data.verificationResults || { isCompliant: null, notes: "", evidence: [] },
        releaseDate: data.releaseDate,
        status: data.status as ReleaseStatus || "Draft",
        equipmentIds: data.equipmentIds || [],
        relatedNCs: data.relatedNCs || [],
        documents: data.documents || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setReleases(prev => [...prev, newRelease]);
      setIsLoading(false);
      return newRelease;
    } catch (error) {
      console.error("Error creating release:", error);
      toast.error("Erro ao criar liberação");
      setIsLoading(false);
      throw error;
    }
  }, []);

  const updateRelease = useCallback(async (updatedRel: ProductRelease) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setReleases(prev => prev.map(rel => 
        rel.id === updatedRel.id 
          ? { ...updatedRel, updatedAt: new Date().toISOString() } 
          : rel
      ));
      setIsLoading(false);
      return updatedRel;
    } catch (error) {
      console.error("Error updating release:", error);
      toast.error("Erro ao atualizar liberação");
      setIsLoading(false);
      throw error;
    }
  }, []);

  const verifyRelease = useCallback(async (releaseId: string, verificationData: { isCompliant: boolean; notes: string; evidence: string[] }) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const status: ReleaseStatus = verificationData.isCompliant ? "Released" : "Rejected";
      const updatedReleases = releases.map(rel => {
        if (rel.id === releaseId) {
          return {
            ...rel,
            verificationResults: {
              isCompliant: verificationData.isCompliant,
              notes: verificationData.notes,
              evidence: verificationData.evidence
            },
            releaseDate: verificationData.isCompliant ? new Date().toISOString() : undefined,
            status,
            updatedAt: new Date().toISOString()
          };
        }
        return rel;
      });
      
      setReleases(updatedReleases);
      setIsLoading(false);
    } catch (error) {
      console.error("Error verifying release:", error);
      toast.error("Erro ao verificar liberação");
      setIsLoading(false);
      throw error;
    }
  }, [releases]);

  const deleteRelease = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      // This would be an API call in a real application
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setReleases(prev => prev.filter(rel => rel.id !== id));
      setIsLoading(false);
    } catch (error) {
      console.error("Error deleting release:", error);
      toast.error("Erro ao excluir liberação");
      setIsLoading(false);
      throw error;
    }
  }, []);

  const getStats = useCallback(() => {
    const totalReleases = releases.length;
    const pendingVerifications = releases.filter(rel => rel.status === "UnderVerification").length;
    const rejectedReleases = releases.filter(rel => rel.status === "Rejected").length;
    
    const releasedItems = releases.filter(rel => rel.status === "Released").length;
    const verifiedItems = releases.filter(rel => 
      rel.status === "Released" || rel.status === "Rejected"
    ).length;
    const releaseRate = verifiedItems > 0 ? (releasedItems / verifiedItems) * 100 : 0;
    
    // Calculate average verification time
    let totalVerificationDays = 0;
    let verifiedCount = 0;
    
    releases.forEach(rel => {
      if (rel.releaseDate && rel.createdAt && 
         (rel.status === "Released" || rel.status === "Rejected")) {
        const releaseDate = new Date(rel.releaseDate);
        const createdDate = new Date(rel.createdAt);
        const diffTime = Math.abs(releaseDate.getTime() - createdDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        totalVerificationDays += diffDays;
        verifiedCount++;
      }
    });
    
    const avgVerificationTime = verifiedCount > 0 ? totalVerificationDays / verifiedCount : 0;
    
    return {
      totalReleases,
      pendingVerifications,
      rejectedReleases,
      releaseRate,
      avgVerificationTime
    };
  }, [releases]);

  return {
    releases,
    isLoading,
    getReleases,
    getReleaseById,
    createRelease,
    updateRelease,
    verifyRelease,
    deleteRelease,
    getStats
  };
};
