
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BasicDocumentInfoProps {
  name: string;
  onNameChange: (value: string) => void;
  department: string;
  onDepartmentChange: (value: string) => void;
  reference: string;
  onReferenceChange: (value: string) => void;
  documentCode: string;
  selectedFolderName?: string;
  selectedFolderSuffix?: string;
  departments: any[];
  references: any[];
  isLoadingDepartments: boolean;
  isLoadingReferences: boolean;
}

export const BasicDocumentInfo: React.FC<BasicDocumentInfoProps> = ({
  name,
  onNameChange,
  department,
  onDepartmentChange,
  reference,
  onReferenceChange,
  documentCode,
  selectedFolderName,
  selectedFolderSuffix,
  departments = [],
  references = [],
  isLoadingDepartments,
  isLoadingReferences,
}) => {
  // Helper for safe ID value (never empty string)
  const safeValue = (val: string | number | undefined | null, fallback: string = "unknown") => {
    // Coerce to string, fallback to placeholder if blank/undefined/null
    if (val === undefined || val === null || val === "") return fallback;
    return String(val);
  };

  return (
    <>
      <div className="space-y-2">
        <Label>Pasta de Destino</Label>
        <Input
          value={selectedFolderName || "Nenhuma pasta selecionada"}
          disabled
          className="bg-muted"
        />
      </div>

      {selectedFolderSuffix && (
        <div className="space-y-2">
          <Label>Código do Documento</Label>
          <Input
            value={documentCode}
            disabled
            className="bg-muted font-medium"
          />
          <p className="text-xs text-muted-foreground">
            Código gerado automaticamente baseado no sufixo da pasta
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label>Nome do Documento</Label>
        <Input
          required
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Digite o nome do documento"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Departamento</Label>
          <Select
            value={department}
            onValueChange={onDepartmentChange}
            disabled={isLoadingDepartments && departments.length === 0}
          >
            <SelectTrigger className={isLoadingDepartments && departments.length === 0 ? "animate-pulse" : ""}>
              <SelectValue placeholder="Selecione o departamento" />
            </SelectTrigger>
            <SelectContent>
              {departments && departments.length > 0 ? (
                departments.map((dept) => (
                  <SelectItem key={safeValue(dept.id)} value={safeValue(dept.id)}>
                    {dept.name || "Sem nome"}
                  </SelectItem>
                ))
              ) : (
                <>
                  <SelectItem value="quality">Qualidade</SelectItem>
                  <SelectItem value="production">Produção</SelectItem>
                  <SelectItem value="engineering">Engenharia</SelectItem>
                  <SelectItem value="maintenance">Manutenção</SelectItem>
                  <SelectItem value="hr">Recursos Humanos</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        {!selectedFolderSuffix && (
          <div className="space-y-2">
            <Label>Referência</Label>
            <Select
              value={reference}
              onValueChange={onReferenceChange}
              disabled={isLoadingReferences && references.length === 0}
            >
              <SelectTrigger className={isLoadingReferences && references.length === 0 ? "animate-pulse" : ""}>
                <SelectValue placeholder="Selecione a referência" />
              </SelectTrigger>
              <SelectContent>
                {references && references.length > 0 ? (
                  references.map((ref) => (
                    <SelectItem key={safeValue(ref.id)} value={safeValue(ref.id)}>
                      {ref.reference ? `${ref.reference}${ref.group_name ? ` (${ref.group_name})` : ""}` : "Sem referência"}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="pop">POP-001 (Procedimento Operacional Padrão)</SelectItem>
                    <SelectItem value="it">IT-001 (Instrução de Trabalho)</SelectItem>
                    <SelectItem value="mq">MQ-001 (Manual da Qualidade)</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </>
  );
};
