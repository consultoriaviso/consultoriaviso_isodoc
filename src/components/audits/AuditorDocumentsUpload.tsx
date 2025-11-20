
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { File, Upload, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AuditorDocumentsUploadProps {
  auditorId: string;
  auditorName: string;
}

interface Document {
  name: string;
  url: string;
}

export function AuditorDocumentsUpload({ auditorId, auditorName }: AuditorDocumentsUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);

  // Carregar documentos existentes quando o componente montar
  useEffect(() => {
    fetchExistingDocuments();
  }, [auditorId]);

  const fetchExistingDocuments = async () => {
    try {
      // Buscar documentos no banco de dados que estão vinculados a este auditor usando type assertion
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('reference', `Auditor: ${auditorName}`)
        .eq('folder_id', 'auditores');
        
      if (error) throw error;
      
      if (data) {
        const docsData = data.map(doc => ({
          name: doc.name,
          url: doc.file_path
        }));
        setDocuments(docsData);
      }
    } catch (error) {
      console.error("Erro ao carregar documentos:", error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error("Selecione pelo menos um arquivo para upload");
      return;
    }

    setIsUploading(true);
    
    try {
      // Garantir que a pasta auditores exista no storage
      const folderPath = `auditores/${auditorId}`;
      
      // Upload de cada arquivo
      const uploadPromises = files.map(async (file) => {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
        const filePath = `${folderPath}/${fileName}`;
        
        const { error: uploadError, data } = await supabase.storage
          .from('documents')
          .upload(filePath, file);
          
        if (uploadError) throw uploadError;
        
        // Criar referência do documento no banco de dados
        const { error: dbError } = await supabase
          .from('documents')
          .insert({
            name: file.name,
            file_path: filePath,
            folder_id: 'auditores', // Pasta 'auditores' conforme solicitado
            status: 'ativo',
            type: 'procedimento',
            department: 'Auditoria',
            reference: `Auditor: ${auditorName}`,
            review_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            created_by: (await supabase.auth.getUser()).data.user?.id || ''
          });
          
        if (dbError) throw dbError;
        
        return { name: file.name, url: filePath };
      });
      
      const uploadedDocs = await Promise.all(uploadPromises);
      setDocuments(prev => [...prev, ...uploadedDocs]);
      setFiles([]);
      
      toast.success(`${uploadedDocs.length} documento(s) enviado(s) com sucesso!`);
      fetchExistingDocuments(); // Recarregar a lista após o upload
    } catch (error: any) {
      console.error("Erro ao fazer upload:", error);
      toast.error(`Erro ao fazer upload: ${error.message || "Erro desconhecido"}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="documents">Anexar Documentos</Label>
        <div className="flex gap-2">
          <Input
            id="documents"
            type="file"
            multiple
            onChange={handleFileChange}
            disabled={isUploading}
            className="flex-1"
          />
          <Button 
            onClick={handleUpload}
            disabled={isUploading || files.length === 0}
          >
            <Upload className="h-4 w-4 mr-2" />
            {isUploading ? "Enviando..." : "Enviar"}
          </Button>
        </div>
      </div>
      
      {files.length > 0 && (
        <div className="space-y-2">
          <Label>Arquivos selecionados</Label>
          <div className="border rounded-md p-2 max-h-40 overflow-y-auto space-y-2">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-muted/50 p-2 rounded">
                <div className="flex items-center gap-2">
                  <File className="h-4 w-4" />
                  <span className="text-sm truncate max-w-[200px]">{file.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {(file.size / 1024).toFixed(1)} KB
                  </Badge>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeFile(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {documents.length > 0 && (
        <div className="space-y-2">
          <Label>Documentos enviados</Label>
          <div className="border rounded-md p-2 max-h-40 overflow-y-auto space-y-2">
            {documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between bg-accent/20 p-2 rounded">
                <div className="flex items-center gap-2">
                  <File className="h-4 w-4 text-primary" />
                  <span className="text-sm truncate max-w-[300px]">{doc.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
