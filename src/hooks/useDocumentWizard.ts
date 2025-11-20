
import { useState, useEffect } from "react";
import { DocumentFormData } from "@/hooks/useDocumentForm";
import { usePermissions } from "@/hooks/usePermissions";

export const useDocumentWizard = (
  formData: DocumentFormData,
  setFormData: React.Dispatch<React.SetStateAction<DocumentFormData>>,
  users: { id: string; username: string; role?: string }[]
) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [stepsCompleted, setStepsCompleted] = useState<{[key: number]: boolean}>({
    1: false,
    2: false,
    3: false
  });
  const { hasRole } = usePermissions();

  // Verificar se o passo atual está completo
  useEffect(() => {
    const checkStepCompletion = () => {
      // Verificação do passo 1 (informações básicas)
      const step1Complete = 
        !!formData.name && 
        !!formData.department &&
        (formData.needsReview === "yes" ? !!formData.reviewPeriod : true);
      
      // Verificação do passo 2 (upload de arquivo)
      const step2Complete = !!formData.file;
      
      // Verificação do passo 3 (revisores e aprovadores)
      const step3Complete = 
        Array.isArray(formData.reviewers) && formData.reviewers.length > 0 &&
        Array.isArray(formData.approvers) && formData.approvers.length > 0;
      
      setStepsCompleted({
        1: step1Complete,
        2: step2Complete,
        3: step3Complete
      });
    };
    
    checkStepCompletion();
  }, [formData]);

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, file: e.target.files[0] });
    }
  };

  // Função para verificar permissões
  const checkPermission = (user: any, permissionKey: 'revisor' | 'aprovador'): boolean => {
    if (!user || typeof user !== 'object') return false;
    
    // Admin e master sempre têm todas as permissões
    if (user.role === 'admin' || user.role === 'master') return true;
    
    // Verificar papéis específicos
    if (permissionKey === 'revisor' && (user.role === 'revisor' || user.role === 'responsavel')) {
      return true;
    }
    
    if (permissionKey === 'aprovador' && (user.role === 'aprovador' || user.role === 'responsavel')) {
      return true;
    }
    
    // Verificar permissões específicas do módulo de documentos
    const userPermissions = user?.permissions?.documents?.roles;
    
    if (!userPermissions) return false;
    
    return !!userPermissions[permissionKey];
  };

  // Garantir que users é sempre um array válido
  const safeUsers = Array.isArray(users) ? users : [];
  
  // Filtrar revisores - usuários com permissão de revisor
  const reviewerUsers = safeUsers.filter(user => 
    checkPermission(user, 'revisor')
  );

  // Filtrar aprovadores - usuários com permissão de aprovador
  const approverUsers = safeUsers.filter(user => 
    checkPermission(user, 'aprovador')
  );

  const handleReviewerToggle = (userId: string) => {
    const currentReviewers = Array.isArray(formData.reviewers) ? [...formData.reviewers] : [];
    
    if (currentReviewers.includes(userId)) {
      // Remove if already selected
      setFormData({
        ...formData,
        reviewers: currentReviewers.filter(id => id !== userId)
      });
    } else {
      // Add if not selected
      setFormData({
        ...formData,
        reviewers: [...currentReviewers, userId]
      });
    }
  };

  const handleApproverToggle = (userId: string) => {
    const currentApprovers = Array.isArray(formData.approvers) ? [...formData.approvers] : [];
    
    if (currentApprovers.includes(userId)) {
      // Remove if already selected
      setFormData({
        ...formData,
        approvers: currentApprovers.filter(id => id !== userId)
      });
    } else {
      // Add if not selected
      setFormData({
        ...formData,
        approvers: [...currentApprovers, userId]
      });
    }
  };

  return {
    currentStep,
    setCurrentStep,
    stepsCompleted,
    nextStep,
    prevStep,
    handleFileChange,
    reviewerUsers,
    approverUsers,
    handleReviewerToggle,
    handleApproverToggle
  };
};
