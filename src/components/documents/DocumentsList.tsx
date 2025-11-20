
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { usePermissions } from "@/hooks/usePermissions";
import { useAuth } from "@/providers/AuthProvider";

interface DocumentsListProps {
  searchTerm: string;
  selectedFolder: string | null;
  onDocumentSelect: (url: string, name: string) => void;
}

export const DocumentsList = ({
  searchTerm,
  selectedFolder,
  onDocumentSelect,
}: DocumentsListProps) => {
  const { hasModuleAccess } = usePermissions();
  const canViewDocuments = hasModuleAccess('documents', 'view');
  const { session } = useAuth();
  const clientId = (session as any)?.client_id;

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["documents", selectedFolder, clientId],
    queryFn: async () => {
      if (!selectedFolder || !canViewDocuments || !clientId) return [];

      let query = supabase
        .from("documents")
        .select("*")
        .eq("folder_id", selectedFolder)
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      const { data, error } = await query;

      if (error) {
        console.error("Erro ao buscar documentos:", error);
        throw error;
      }

      return data;
    },
    enabled: !!selectedFolder && canViewDocuments && !!clientId,
  });

  const filteredDocuments = documents.filter(
    (doc) =>
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <Card className="p-6">
        <p>Carregando documentos...</p>
      </Card>
    );
  }

  // If no folder is selected, return null instead of showing a message
  if (!selectedFolder) {
    return null;
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {filteredDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8">
            <FileText className="h-12 w-12 text-muted-foreground opacity-20 mb-2" />
            <p className="text-muted-foreground">Nenhum documento encontrado</p>
          </div>
        ) : (
          filteredDocuments.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-4 rounded-lg border hover:bg-secondary transition-colors cursor-pointer"
              onClick={() => onDocumentSelect(doc.file_path, doc.name)}
            >
              <div className="flex items-start space-x-4">
                <FileText className="h-5 w-5 text-primary mt-1" />
                <div>
                  <h3 className="font-medium">{doc.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {doc.reference} • {doc.department}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Registrado há{" "}
                    {formatDistanceToNow(new Date(doc.created_at), {
                      addSuffix: true,
                      locale: ptBR,
                    })}
                  </p>
                </div>
              </div>
              <Badge variant={doc.status === "Aprovado" ? "default" : "secondary"}>
                {doc.status}
              </Badge>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
