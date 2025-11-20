
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";

interface LogoUploadProps {
  logoUrl: string | null;
  setLogoUrl: (url: string | null) => void;
  setLogoFile: (file: File | null) => void;
  showMediaSelector: boolean;
  setShowMediaSelector: (show: boolean) => void;
}

export function LogoUpload({
  logoUrl,
  setLogoUrl,
  setLogoFile,
  showMediaSelector,
  setShowMediaSelector,
}: LogoUploadProps) {
  const [checkingBucket, setCheckingBucket] = useState(false);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast.error("O tamanho máximo permitido é 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Por favor, selecione uma imagem");
        return;
      }

      const fileReader = new FileReader();
      fileReader.onload = (event) => {
        if (event.target?.result) {
          setLogoUrl(event.target.result as string);
          setLogoFile(file);
          console.log("Logo temporário carregado do arquivo local");
        }
      };
      fileReader.readAsDataURL(file);
    }
  };
  
  const handleRemoveLogo = () => {
    setLogoUrl(null);
    setLogoFile(null);
    toast.success("Logo removido");
  };

  return (
    <div className="flex items-center justify-center mb-8">
      <div className="flex flex-col items-center">
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg w-40 h-40 flex items-center justify-center mb-4 overflow-hidden relative bg-white"
        >
          {logoUrl ? (
            <>
              <img
                src={logoUrl}
                alt="Logo da Empresa"
                className="max-w-full max-h-full object-contain p-1"
              />
              <button
                onClick={handleRemoveLogo}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                title="Remover logo"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="text-gray-400 flex flex-col items-center">
              <Upload className="h-10 w-10 mb-2" />
              <span className="text-sm">Logo da Empresa</span>
            </div>
          )}
        </div>
        <div>
          <Button
            type="button" 
            variant="default"
            className="flex items-center"
            onClick={() => document.getElementById('logo-upload')?.click()}
          >
            <Upload className="h-4 w-4 mr-2" />
            <span>Upload</span>
            <input
              id="logo-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoChange}
            />
          </Button>
        </div>
      </div>
    </div>
  );
}
