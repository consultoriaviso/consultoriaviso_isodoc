
import { supabase } from "@/integrations/supabase/client";
import { DocumentFormData } from "@/hooks/useDocumentForm";
import { toast } from "sonner";

export const saveDocument = async (
  formData: DocumentFormData,
  selectedFolder: string,
  documentCode: string,
  userId: string
): Promise<boolean> => {
  try {
    let filePath = "";
    if (formData.file) {
      const fileExt = formData.file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const storagePath = `documents/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(storagePath, formData.file);
      
      if (uploadError) {
        console.error("Error uploading file:", uploadError);
        toast.error("Erro ao fazer upload do arquivo");
        return false;
      }
      
      filePath = storagePath;
    }
    
    const { data, error } = await supabase
      .from('documents')
      .insert({
        name: formData.name,
        folder_id: selectedFolder,
        file_path: filePath,
        department: formData.department,
        reference: documentCode || formData.reference,
        status: "Em Elaboração",
        type: "document" as any, // Using type assertion to fix the type issue
        created_by: userId,
        review_date: formData.needsReview === "yes" 
          ? new Date(Date.now() + (parseInt(formData.reviewPeriod) * 30 * 24 * 60 * 60 * 1000)).toISOString() 
          : new Date(Date.now() + (12 * 30 * 24 * 60 * 60 * 1000)).toISOString(),
        reviewers: formData.reviewers,
        approvers: formData.approvers
      })
      .select()
      .single();
    
    if (error) {
      console.error("Error creating document:", error);
      toast.error("Erro ao criar documento");
      return false;
    }
    
    const documentId = data.id;
    
    for (const reviewerId of formData.reviewers) {
      await supabase
        .from('notifications')
        .insert({
          user_id: reviewerId,
          title: "Novo documento para revisão",
          message: `Você foi designado como revisor do documento ${formData.name}`,
          type: "document_review",
          reference_id: documentId
        });
    }
    
    toast.success("Documento salvo com sucesso!");
    return true;
    
  } catch (error) {
    console.error("Error saving document:", error);
    toast.error("Erro ao salvar documento");
    return false;
  }
};
