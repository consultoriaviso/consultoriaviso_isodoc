
import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Upload, Eye, CheckCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";

interface MediaFile {
  name: string;
  url: string;
  id: string;
  size: number;
  created_at: string;
}

export function MediaManagement() {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Carregar a lista de arquivos no bucket 'midia'
  useEffect(() => {
    fetchMediaFiles();
  }, []);

  const fetchMediaFiles = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.storage.from("midia").list();
      
      if (error) {
        throw error;
      }

      if (data) {
        // Montar URLs públicas para os arquivos
        const filesWithUrls = await Promise.all(
          data.map(async (file) => {
            const { data: urlData } = supabase.storage
              .from("midia")
              .getPublicUrl(file.name);
            
            return {
              name: file.name,
              url: urlData.publicUrl,
              id: file.id,
              size: file.metadata.size,
              created_at: file.created_at
            };
          })
        );
        setMediaFiles(filesWithUrls);
      }
    } catch (error) {
      console.error("Erro ao buscar arquivos de mídia:", error);
      toast.error("Não foi possível carregar os arquivos de mídia.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      
      // Verificar se é uma imagem
      if (!file.type.match('image.*')) {
        toast.error("Por favor, selecione um arquivo de imagem (JPG ou PNG).");
        return;
      }
      
      // Verificar o tamanho (limite de 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("O arquivo é muito grande. O tamanho máximo permitido é 5MB.");
        return;
      }
      
      setSelectedFile(file);
      
      // Criar URL de preview
      const fileReader = new FileReader();
      fileReader.onload = (e) => {
        if (e.target?.result) {
          setPreviewUrl(e.target.result as string);
        }
      };
      fileReader.readAsDataURL(file);
    }
  };

  // Função para redimensionar a imagem para 200x200px
  const resizeImage = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível obter o contexto do canvas'));
          return;
        }
        
        // Desenhar a imagem redimensionada
        ctx.drawImage(img, 0, 0, 200, 200);
        
        // Converter para blob
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Falha ao converter canvas para blob'));
          }
        }, file.type);
      };
      
      img.onerror = () => {
        reject(new Error('Erro ao carregar a imagem'));
      };
    });
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Selecione um arquivo para fazer upload.");
      return;
    }

    setIsUploading(true);

    try {
      // Redimensionar a imagem se for JPG ou PNG
      let fileToUpload: Blob | File = selectedFile;
      if (selectedFile.type === 'image/jpeg' || selectedFile.type === 'image/png') {
        fileToUpload = await resizeImage(selectedFile);
      }

      const fileName = `${Date.now()}_${selectedFile.name}`;
      
      const { data, error } = await supabase.storage
        .from("midia")
        .upload(fileName, fileToUpload, {
          cacheControl: "3600",
          upsert: false
        });

      if (error) {
        throw error;
      }

      toast.success("Arquivo enviado com sucesso!");
      setSelectedFile(null);
      setPreviewUrl(null);
      fetchMediaFiles();
    } catch (error: any) {
      console.error("Erro no upload:", error);
      toast.error(`Erro ao fazer upload: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (fileName: string) => {
    if (!confirm("Tem certeza que deseja excluir este arquivo?")) {
      return;
    }

    try {
      const { error } = await supabase.storage.from("midia").remove([fileName]);
      
      if (error) {
        throw error;
      }
      
      toast.success("Arquivo excluído com sucesso!");
      setMediaFiles((prev) => prev.filter((file) => file.name !== fileName));
    } catch (error: any) {
      console.error("Erro ao excluir arquivo:", error);
      toast.error(`Erro ao excluir arquivo: ${error.message}`);
    }
  };

  const selectForUse = (file: MediaFile) => {
    navigator.clipboard.writeText(file.url);
    toast.success("URL do arquivo copiada para a área de transferência!", {
      description: "Você pode usá-la em qualquer lugar do sistema."
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-secondary p-6">
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Gestão de Mídias</h1>
                <p className="text-muted-foreground">
                  Gerencie imagens e outros arquivos de mídia para uso no sistema
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Área de Upload */}
                <Card className="lg:col-span-1">
                  <CardHeader>
                    <CardTitle>Upload de Nova Mídia</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center">
                        {previewUrl ? (
                          <div className="mb-4">
                            <img 
                              src={previewUrl} 
                              alt="Preview" 
                              className="max-w-full max-h-48 rounded" 
                            />
                          </div>
                        ) : (
                          <Upload className="h-12 w-12 text-gray-400 mb-2" />
                        )}
                        
                        <label 
                          htmlFor="media-upload" 
                          className={`cursor-pointer text-center ${previewUrl ? "mt-2" : ""}`}
                        >
                          <span className="text-primary font-medium">
                            Clique para selecionar
                          </span>{" "}
                          ou arraste um arquivo
                          <p className="text-xs text-gray-500 mt-1">
                            JPG ou PNG (max. 5MB)
                          </p>
                          <input
                            id="media-upload"
                            type="file"
                            accept="image/jpeg, image/png"
                            className="hidden"
                            onChange={handleFileChange}
                          />
                        </label>
                      </div>

                      {selectedFile && (
                        <div className="text-sm">
                          <p className="font-medium">{selectedFile.name}</p>
                          <p className="text-gray-500">
                            {formatFileSize(selectedFile.size)}
                          </p>
                        </div>
                      )}

                      <Button 
                        className="w-full" 
                        onClick={handleUpload} 
                        disabled={!selectedFile || isUploading}
                      >
                        {isUploading ? (
                          <>
                            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></span>
                            Enviando...
                          </>
                        ) : (
                          <>Upload</>
                        )}
                      </Button>

                      <Alert>
                        <AlertTitle>Importante!</AlertTitle>
                        <AlertDescription>
                          As imagens serão automaticamente redimensionadas para 200x200 pixels.
                        </AlertDescription>
                      </Alert>
                    </div>
                  </CardContent>
                </Card>

                {/* Lista de Arquivos */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Mídias Disponíveis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="flex justify-center items-center h-40">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : mediaFiles.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <p>Nenhum arquivo de mídia encontrado.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {mediaFiles.map((file) => (
                          <div 
                            key={file.id} 
                            className="border rounded-lg p-3 flex flex-col space-y-2"
                          >
                            <div className="aspect-square bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                              <img 
                                src={file.url} 
                                alt={file.name} 
                                className="max-w-full max-h-full object-contain" 
                              />
                            </div>
                            <div className="text-sm truncate" title={file.name}>
                              {file.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatFileSize(file.size)}
                            </div>
                            <div className="flex justify-between mt-2">
                              <Button 
                                variant="outline" 
                                size="icon" 
                                title="Visualizar"
                                onClick={() => window.open(file.url, '_blank')}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="icon" 
                                title="Selecionar para uso" 
                                className="text-green-600"
                                onClick={() => selectForUse(file)}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="icon" 
                                title="Excluir" 
                                className="text-red-600"
                                onClick={() => handleDelete(file.name)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}
