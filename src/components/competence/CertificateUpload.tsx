
import { useState } from "react";
import { toast } from "sonner";
import { Certificate } from "@/types/competence";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { FileUp, Trash2, Eye, AlertTriangle } from "lucide-react";

interface CertificateUploadProps {
  employeeId: string;
  certificates: Certificate[];
  relatedSkills: string[];
  educationLevel?: string;
  onCertificatesChange: (certificates: Certificate[]) => void;
}

export function CertificateUpload({ 
  employeeId, 
  certificates, 
  relatedSkills, 
  educationLevel,
  onCertificatesChange 
}: CertificateUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [certificateName, setCertificateName] = useState("");
  const [certificateType, setCertificateType] = useState<"education" | "skill">("education");
  const [relatedSkill, setRelatedSkill] = useState("");

  const hasEducationCertificate = certificates.some(cert => cert.type === "education");
  const skillsWithCertificates = certificates
    .filter(cert => cert.type === "skill")
    .map(cert => cert.relatedSkill);
  
  const skillsWithoutCertificates = relatedSkills.filter(
    skill => !skillsWithCertificates.includes(skill)
  );

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    if (file.size > 5 * 1024 * 1024) {
      toast.error("O arquivo deve ter menos de 5MB");
      return;
    }

    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      toast.error("O arquivo deve ser PDF, JPEG ou PNG");
      return;
    }

    if (!certificateName) {
      toast.error("Informe o nome do certificado");
      return;
    }

    if (certificateType === "skill" && !relatedSkill) {
      toast.error("Selecione uma competência relacionada");
      return;
    }

    try {
      setUploading(true);

      // Upload to Storage
      const fileName = `certificates/${employeeId}/${Date.now()}_${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('employee-docs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = await supabase.storage
        .from('employee-docs')
        .getPublicUrl(fileName);

      // Create certificate object
      const newCertificate: Certificate = {
        id: Date.now().toString(),
        name: certificateName,
        type: certificateType,
        fileUrl: urlData.publicUrl,
        uploadDate: new Date(),
        relatedSkill: certificateType === "skill" ? relatedSkill : undefined,
        verificationStatus: "Pendente"
      };

      // Update state
      const updatedCertificates = [...certificates, newCertificate];
      onCertificatesChange(updatedCertificates);

      // Reset form
      setCertificateName("");
      setCertificateType("education");
      setRelatedSkill("");
      event.target.value = "";

      toast.success("Certificado enviado com sucesso");
    } catch (error) {
      console.error("Erro ao enviar arquivo:", error);
      toast.error("Erro ao enviar arquivo. Tente novamente.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteCertificate = async (certificate: Certificate) => {
    try {
      // Extract filename from URL
      const filePathMatch = certificate.fileUrl.match(/employee-docs\/(.+)$/);
      if (filePathMatch && filePathMatch[1]) {
        // Delete from storage
        await supabase.storage
          .from('employee-docs')
          .remove([filePathMatch[1]]);
      }

      // Update state
      const updatedCertificates = certificates.filter(cert => cert.id !== certificate.id);
      onCertificatesChange(updatedCertificates);

      toast.success("Certificado removido com sucesso");
    } catch (error) {
      console.error("Erro ao remover arquivo:", error);
      toast.error("Erro ao remover arquivo. Tente novamente.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">Certificados e Comprovantes</h3>
          
          {/* Alert for missing education certificate */}
          {educationLevel && !hasEducationCertificate && (
            <div className="flex items-center text-amber-600 text-sm">
              <AlertTriangle className="h-4 w-4 mr-1" />
              Falta comprovante de escolaridade
            </div>
          )}
        </div>

        {/* Upload form */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-md bg-muted/20">
          <div>
            <Label htmlFor="certificateName">Nome do Documento</Label>
            <Input
              id="certificateName"
              value={certificateName}
              onChange={(e) => setCertificateName(e.target.value)}
              placeholder="Ex: Diploma de Graduação"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="certificateType">Tipo de Documento</Label>
            <Select 
              value={certificateType} 
              onValueChange={(value) => setCertificateType(value as "education" | "skill")}
            >
              <SelectTrigger id="certificateType" className="mt-1 bg-white">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="education">Comprovante de Escolaridade</SelectItem>
                <SelectItem value="skill">Certificado de Competência</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {certificateType === "skill" && (
            <div>
              <Label htmlFor="relatedSkill">Competência Relacionada</Label>
              <Select 
                value={relatedSkill} 
                onValueChange={setRelatedSkill}
                disabled={relatedSkills.length === 0}
              >
                <SelectTrigger id="relatedSkill" className="mt-1 bg-white">
                  <SelectValue placeholder="Selecione a competência" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {relatedSkills.map((skill) => (
                    <SelectItem key={skill} value={skill}>
                      {skill}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          <div className="md:col-span-2">
            <Label htmlFor="certificateFile">Arquivo (PDF, JPEG, PNG)</Label>
            <Input
              id="certificateFile"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
              disabled={uploading}
              className="mt-1"
            />
          </div>
          
          <div className="flex items-end">
            <Button 
              type="button"
              disabled={uploading || !certificateName || (certificateType === "skill" && !relatedSkill)}
              className="w-full"
            >
              {uploading ? (
                <span className="flex items-center">
                  <span className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  Enviando...
                </span>
              ) : (
                <span className="flex items-center">
                  <FileUp className="h-4 w-4 mr-2" />
                  Enviar Documento
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Missing certificates alerts */}
      {skillsWithoutCertificates.length > 0 && (
        <div className="text-amber-600 text-sm p-3 bg-amber-50 rounded border border-amber-200">
          <div className="flex items-center font-medium mb-1">
            <AlertTriangle className="h-4 w-4 mr-1" />
            Competências sem certificados:
          </div>
          <ul className="list-disc list-inside pl-1">
            {skillsWithoutCertificates.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Certificates list */}
      {certificates.length > 0 ? (
        <div className="border rounded-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Documento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data de Envio
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {certificates.map((certificate) => (
                <tr key={certificate.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {certificate.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {certificate.type === "education" 
                      ? "Escolaridade" 
                      : `Competência: ${certificate.relatedSkill}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      certificate.verificationStatus === "Verificado" 
                        ? "bg-green-100 text-green-800" 
                        : certificate.verificationStatus === "Rejeitado"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {certificate.verificationStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(certificate.uploadDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(certificate.fileUrl, '_blank')}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteCertificate(certificate)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center p-4 bg-muted rounded-md text-muted-foreground">
          Nenhum documento enviado.
        </div>
      )}
    </div>
  );
}
