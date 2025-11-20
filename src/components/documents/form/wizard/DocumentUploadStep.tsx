
import React from "react";
import { Check } from "lucide-react";
import { DocumentUpload } from "@/components/documents/form/sections/DocumentUpload";

interface DocumentUploadStepProps {
  file: File | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const DocumentUploadStep: React.FC<DocumentUploadStepProps> = ({
  file,
  onFileChange,
}) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <h3 className="text-lg font-medium">Upload do Documento</h3>
      <DocumentUpload onFileChange={onFileChange} />
      {file && (
        <div className="p-4 border rounded-md bg-green-50 border-green-200 text-green-700 flex items-center gap-2">
          <Check className="h-5 w-5" />
          <span>Arquivo "{file.name}" carregado com sucesso</span>
        </div>
      )}
    </div>
  );
};
