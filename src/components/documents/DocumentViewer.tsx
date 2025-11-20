
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

interface DocumentViewerProps {
  url: string | null;
  name: string;
}

export const DocumentViewer = ({ url, name }: DocumentViewerProps) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const { hasModuleAccess, hasRole } = usePermissions();
  
  // Verificar permissões para baixar documentos
  const canDownloadDocuments = hasModuleAccess('documents', 'edit') || 
                              hasRole('documents', 'aprovador') || 
                              hasRole('documents', 'revisor');

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  const handleDownload = async () => {
    if (!url) return;

    if (!canDownloadDocuments) {
      toast.error("Você não tem permissão para baixar documentos");
      return;
    }

    try {
      const { data, error } = await supabase.storage
        .from("documents")
        .download(url);

      if (error) {
        throw error;
      }

      const blob = new Blob([data], { type: "application/pdf" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Erro ao baixar arquivo:", error);
      toast.error("Erro ao baixar o arquivo");
    }
  };

  // Prevenir impressão
  if (typeof window !== "undefined") {
    window.onbeforeprint = () => {
      if (!canDownloadDocuments) {
        toast.error("Impressão não permitida");
        return false;
      }
    };
  }

  if (!url) {
    return (
      <Card className="p-6 flex items-center justify-center min-h-[400px] transition-all duration-300">
        <p className="text-muted-foreground">
          Selecione um documento para visualizar
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 transition-all duration-300">
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setPageNumber((prev) => Math.max(1, prev - 1))}
            disabled={pageNumber <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="py-2">
            Página {pageNumber} de {numPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setPageNumber((prev) => Math.min(numPages, prev + 1))}
            disabled={pageNumber >= numPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        {canDownloadDocuments && (
          <Button variant="outline" size="icon" onClick={handleDownload}>
            <Download className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex justify-center">
        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center justify-center min-h-[400px]">
              <p>Carregando documento...</p>
            </div>
          }
        >
          <Page
            pageNumber={pageNumber}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="max-w-full"
            width={window.innerWidth > 1200 ? 600 : window.innerWidth > 768 ? 500 : window.innerWidth - 80}
          />
        </Document>
      </div>
    </Card>
  );
};
