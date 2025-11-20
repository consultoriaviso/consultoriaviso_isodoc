
import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { FolderStructure } from "@/components/documents/FolderStructure";
import { DocumentsList } from "@/components/documents/DocumentsList";
import { DocumentViewer } from "@/components/documents/DocumentViewer";
import { DocumentsDialog } from "@/components/documents/DocumentsDialog";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { usePermissions } from "@/hooks/usePermissions";

export function Documents() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedFolderName, setSelectedFolderName] = useState("");
  const [selectedFolderSuffix, setSelectedFolderSuffix] = useState<string | undefined>();
  const [showDialog, setShowDialog] = useState(false);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(null);
  const [selectedDocumentName, setSelectedDocumentName] = useState("");
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  
  const { hasRole } = usePermissions();
  const canCreateDocument = hasRole('documents', 'elaborador');

  const handleFolderSelect = (folderId: string, folderName: string, folderSuffix?: string) => {
    setSelectedFolder(folderId);
    setSelectedFolderName(folderName);
    setSelectedFolderSuffix(folderSuffix);
    setSelectedDocumentUrl(null);
    setSelectedDocumentName("");
  };

  const handleDocumentSelect = (url: string, name: string) => {
    // For Supabase storage URLs, construct the complete URL
    const documentUrl = url.startsWith("http") 
      ? url 
      : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/${url}`;
      
    setSelectedDocumentUrl(documentUrl);
    setSelectedDocumentName(name);
  };

  const handleMenuToggle = (isCollapsed: boolean) => {
    setIsMenuCollapsed(isCollapsed);
  };

  return (
    <PageLayout
      title="Gestão de Documentos"
      description="Gerencie os documentos do sistema de gestão da qualidade"
      backUrl="/dashboard"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar documentos..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {canCreateDocument && (
          <Button 
            onClick={() => setShowDialog(true)}
            disabled={!selectedFolder}
          >
            <Plus className="mr-2 h-4 w-4" />
            Novo Documento
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="flex gap-6">
          <FolderStructure 
            selectedFolder={selectedFolder} 
            onFolderSelect={handleFolderSelect}
            onMenuToggle={handleMenuToggle}
          />
          
          <div className={`flex-1 transition-all duration-300 ${
            selectedDocumentUrl
              ? isMenuCollapsed
                ? 'grid grid-cols-1' // Quando o menu está recolhido e um documento está selecionado
                : 'grid grid-cols-1 xl:grid-cols-2' // Quando o menu está expandido e um documento está selecionado
              : 'grid grid-cols-1' // Quando nenhum documento está selecionado
          } gap-6`}>
            {selectedFolder && (
              <DocumentsList 
                searchTerm={searchTerm} 
                selectedFolder={selectedFolder} 
                onDocumentSelect={handleDocumentSelect} 
              />
            )}
            <DocumentViewer 
              url={selectedDocumentUrl} 
              name={selectedDocumentName} 
            />
          </div>
        </div>
      </div>

      <DocumentsDialog 
        open={showDialog}
        onOpenChange={setShowDialog}
        selectedFolder={selectedFolder}
        selectedFolderName={selectedFolderName}
        selectedFolderSuffix={selectedFolderSuffix}
      />
    </PageLayout>
  );
}
