
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AlertCircle, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface MediaSelectorProps {
  show: boolean;
  onSelect: (url: string) => void;
}

export function MediaSelector({ show, onSelect }: MediaSelectorProps) {
  const [mediaFiles, setMediaFiles] = useState<{ name: string; url: string }[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (show) {
      fetchMediaFiles();
    }
  }, [show]);

  const fetchMediaFiles = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log("Buscando arquivos no bucket 'midia'...");
      const { data, error } = await supabase.storage.from("midia").list();

      if (error) {
        console.error("Erro detalhado ao buscar arquivos:", error);
        setError("Erro ao buscar arquivos de mídia. Verifique o console para mais detalhes.");
        return;
      }

      if (data && data.length > 0) {
        console.log(`Encontrados ${data.length} arquivos no bucket 'midia'`);
        // Montar URLs públicas para os arquivos
        const filesWithUrls = data
          .filter(file => !file.name.includes('.emptyFolderPlaceholder'))
          .map((file) => {
            const { data: urlData } = supabase.storage
              .from("midia")
              .getPublicUrl(file.name);

            return {
              name: file.name,
              url: urlData.publicUrl,
            };
          });
        
        console.log("Arquivos com URLs:", filesWithUrls);
        setMediaFiles(filesWithUrls);
      } else {
        console.log("Nenhum arquivo encontrado no bucket 'midia'");
        setMediaFiles([]);
      }
    } catch (error) {
      console.error("Erro ao buscar arquivos de mídia:", error);
      setError("Não foi possível carregar as mídias disponíveis.");
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="border rounded-lg p-4 mb-4 relative">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-medium">Selecione uma imagem</h3>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => onSelect("")}
          className="h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      {error ? (
        <Alert variant="destructive" className="mb-3">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}{" "}
            <Link to="/media" className="underline font-medium">
              Acesse a gestão de mídia
            </Link>{" "}
            para adicionar imagens.
          </AlertDescription>
        </Alert>
      ) : loading ? (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-gray-500">Carregando mídias...</p>
        </div>
      ) : mediaFiles.length === 0 ? (
        <div className="text-center py-4 text-gray-500">
          <p>
            Nenhuma mídia disponível.{" "}
            <Link to="/media" className="text-primary">
              Adicione uma mídia
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {mediaFiles.map((file) => (
            <div
              key={file.name}
              className="border rounded cursor-pointer hover:border-primary transition-colors aspect-square flex items-center justify-center overflow-hidden bg-white p-1"
              onClick={() => onSelect(file.url)}
            >
              <img
                src={file.url}
                alt={file.name}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
