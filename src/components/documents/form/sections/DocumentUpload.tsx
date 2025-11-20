
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface DocumentUploadProps {
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  onFileChange,
}) => {
  return (
    <div className="space-y-2">
      <Label>Upload do Documento</Label>
      <Input
        type="file"
        onChange={onFileChange}
        accept=".pdf,.doc,.docx"
        required
      />
    </div>
  );
};
