
import React from "react";
import { DocumentFormData } from "@/hooks/useDocumentForm";
import { usePermissions } from "@/hooks/usePermissions";
import { BasicDocumentInfo } from "./sections/BasicDocumentInfo";
import { ReviewSettings } from "./sections/ReviewSettings";
import { ReviewerApproverSelector } from "./sections/ReviewerApproverSelector";
import { DocumentUpload } from "./sections/DocumentUpload";

interface DocumentFormFieldsProps {
  formData: DocumentFormData;
  setFormData: React.Dispatch<React.SetStateAction<DocumentFormData>>;
  documentCode: string;
  selectedFolderName?: string;
  selectedFolderSuffix?: string;
  departments: any[];
  references: any[];
  users: { id: string; username: string; role?: string }[];
  isLoadingDepartments: boolean;
  isLoadingReferences: boolean;
  isLoadingUsers: boolean;
  session: any;
}

export const DocumentFormFields: React.FC<DocumentFormFieldsProps> = ({
  formData,
  setFormData,
  documentCode,
  selectedFolderName,
  selectedFolderSuffix,
  departments = [],
  references = [],
  users = [],
  isLoadingDepartments,
  isLoadingReferences,
  isLoadingUsers,
  session,
}) => {
  const { hasRole } = usePermissions();
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, file: e.target.files[0] });
    }
  };

  // Garantir que users é sempre um array válido
  const safeUsers = Array.isArray(users) ? users : [];
  
  // Função para verificar permissões (tanto pelo sistema de permissões quanto por role admin/master)
  const checkPermission = (user: any, permissionKey: 'revisor' | 'aprovador'): boolean => {
    if (!user || typeof user !== 'object') return false;
    
    // Admin e master sempre têm todas as permissões
    if (user.role === 'admin' || user.role === 'master') return true;
    
    // Master, admin, revisor, aprovador são permissões específicas
    if (permissionKey === 'revisor' && (user.role === 'revisor' || user.role === 'responsavel')) {
      return true;
    }
    
    if (permissionKey === 'aprovador' && user.role === 'aprovador') {
      return true;
    }
    
    // Verificar permissões específicas do usuário via session
    const userPermissionsForDocuments = session?.permissions?.documents?.roles;
    
    if (!userPermissionsForDocuments) return false;
    
    return !!userPermissionsForDocuments[permissionKey];
  };

  // Filtrar e mapear revisores
  const reviewerOptions = safeUsers
    .filter(user => checkPermission(user, 'revisor'))
    .map(user => ({
      value: user.id,
      label: user.username || 'Usuário sem nome'
    }));

  // Filtrar e mapear aprovadores
  const approverOptions = safeUsers
    .filter(user => checkPermission(user, 'aprovador'))
    .map(user => ({
      value: user.id,
      label: user.username || 'Usuário sem nome'
    }));

  console.log("Opções disponíveis:", { 
    reviewerOptions, 
    approverOptions, 
    allUsers: safeUsers.map(u => u && typeof u === 'object' ? `${u.username} (${u.id})` : 'Invalid user'),
    session
  });

  // Garantir que reviewers e approvers são sempre arrays
  const reviewers = Array.isArray(formData.reviewers) ? formData.reviewers : [];
  const approvers = Array.isArray(formData.approvers) ? formData.approvers : [];

  return (
    <>
      <BasicDocumentInfo
        name={formData.name}
        onNameChange={(value) => setFormData({ ...formData, name: value })}
        department={formData.department}
        onDepartmentChange={(value) => setFormData({ ...formData, department: value })}
        reference={formData.reference}
        onReferenceChange={(value) => setFormData({ ...formData, reference: value })}
        documentCode={documentCode}
        selectedFolderName={selectedFolderName}
        selectedFolderSuffix={selectedFolderSuffix}
        departments={departments}
        references={references}
        isLoadingDepartments={isLoadingDepartments}
        isLoadingReferences={isLoadingReferences}
      />

      <ReviewSettings
        needsReview={formData.needsReview}
        onNeedsReviewChange={(value) => setFormData({ ...formData, needsReview: value })}
        reviewPeriod={formData.reviewPeriod}
        onReviewPeriodChange={(value) => setFormData({ ...formData, reviewPeriod: value })}
        author={session?.username || ""}
      />

      <ReviewerApproverSelector
        reviewers={reviewers}
        onReviewersChange={(value) => {
          console.log("Atualizando revisores:", value);
          setFormData({ ...formData, reviewers: value });
        }}
        approvers={approvers}
        onApproversChange={(value) => {
          console.log("Atualizando aprovadores:", value);
          setFormData({ ...formData, approvers: value });
        }}
        reviewerOptions={reviewerOptions}
        approverOptions={approverOptions}
        isLoadingUsers={isLoadingUsers}
      />

      <DocumentUpload onFileChange={handleFileChange} />
    </>
  );
};
