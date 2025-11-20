
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { usePermissions } from "@/hooks/usePermissions";
import { useDocumentForm } from "@/hooks/useDocumentForm";
import { DocumentFormWizard } from "@/components/documents/DocumentFormWizard";
import { ConfirmationDialog } from "./form/ConfirmationDialog";
import { saveDocument } from "@/services/documentService";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

interface DocumentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedFolder: string | null;
  selectedFolderName?: string;
  selectedFolderSuffix?: string;
}

export const DocumentsDialog = ({
  open,
  onOpenChange,
  selectedFolder,
  selectedFolderName,
  selectedFolderSuffix,
}: DocumentsDialogProps) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  const { hasRole, session } = usePermissions();
  const isElaborator = hasRole('documents', 'elaborador');

  const { 
    formData, 
    setFormData, 
    departments,
    references,
    users,
    documentTypes,
    isLoadingDepartments,
    isLoadingReferences,
    isLoadingUsers,
    isLoadingDocumentTypes,
    documentCode,
    connectionError,
    fetchNextDocumentNumber,
    fetchDepartments,
    fetchReferences,
    fetchUsers,
    fetchDocumentTypes,
    resetForm,
    clearFetchFlags
  } = useDocumentForm(selectedFolderSuffix);

  // Update author in formData when session changes
  useEffect(() => {
    if (session?.user_id && !formData.author) {
      setFormData(prev => ({
        ...prev,
        author: session.user_id
      }));
    }
  }, [session, formData.author, setFormData]);

  useEffect(() => {
    if (open) {
      // Verificar permissão ao abrir o diálogo
      if (!isElaborator) {
        toast.error("Você não tem permissão para criar documentos");
        onOpenChange(false);
        return;
      }
      
      // Limpar flags de tentativa de busca para permitir novas requisições
      clearFetchFlags();
      
      // Fetch data when dialog opens
      fetchDepartments();
      fetchReferences();
      fetchUsers();
      fetchDocumentTypes();
      if (selectedFolderSuffix) {
        fetchNextDocumentNumber(selectedFolderSuffix);
      }
    }
  }, [open, selectedFolderSuffix, isElaborator, onOpenChange, fetchDepartments, fetchReferences, fetchUsers, fetchDocumentTypes, fetchNextDocumentNumber, clearFetchFlags]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isElaborator) {
      toast.error("Você não tem permissão para criar documentos");
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmedSubmit = async () => {
    if (!isElaborator || !session?.user_id || !selectedFolder) {
      toast.error("Você não tem permissão para criar documentos");
      return;
    }

    const success = await saveDocument(
      formData,
      selectedFolder,
      documentCode,
      session.user_id
    );
    
    if (success) {
      setShowConfirmation(false);
      onOpenChange(false);
      resetForm();
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Novo Documento</DialogTitle>
            <DialogDescription>
              Siga os passos para criar um novo documento. Agora com suporte a múltiplas normas ISO.
            </DialogDescription>
          </DialogHeader>

          {connectionError && (
            <Alert variant="warning" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Atenção</AlertTitle>
              <AlertDescription>
                Detectamos um problema de conexão com o servidor. Alguns dados podem não estar atualizados, 
                mas você ainda pode continuar criando seu documento usando as opções padrão.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex-1 overflow-y-auto pr-1">
            <DocumentFormWizard
              formData={formData}
              setFormData={setFormData}
              documentCode={documentCode}
              selectedFolderName={selectedFolderName}
              selectedFolderSuffix={selectedFolderSuffix}
              departments={departments}
              references={references}
              users={users}
              isLoadingDepartments={isLoadingDepartments}
              isLoadingReferences={isLoadingReferences}
              isLoadingUsers={isLoadingUsers}
              session={session}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={showConfirmation}
        onOpenChange={setShowConfirmation}
        onConfirm={handleConfirmedSubmit}
        selectedFolderName={selectedFolderName}
        documentCode={documentCode}
      />
    </>
  );
};
