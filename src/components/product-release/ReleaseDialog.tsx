
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AITextField } from "@/components/management-review/AITextField";
import { useHuggingFaceAI } from "@/hooks/useHuggingFaceAI";
import { ProductRelease, ReleaseStatus } from "@/types/product-release";
import { useProductReleases } from "@/hooks/useProductReleases";
import { toast } from "sonner";

interface ReleaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  release?: ProductRelease | null;
}

export function ReleaseDialog({ open, onOpenChange, release }: ReleaseDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [productService, setProductService] = useState("");
  const [acceptanceCriteria, setAcceptanceCriteria] = useState("");
  const [requirementId, setRequirementId] = useState("");
  const [processId, setProcessId] = useState("");
  const [equipmentIds, setEquipmentIds] = useState<string[]>([]);
  const [documents, setDocuments] = useState<string[]>([]);
  const [status, setStatus] = useState<ReleaseStatus>("Draft");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { summarizeText, isLoading } = useHuggingFaceAI();
  const { createRelease, updateRelease } = useProductReleases();

  useEffect(() => {
    if (release) {
      setTitle(release.title);
      setDescription(release.description);
      setAiSummary(release.aiSummary || "");
      setProductService(release.productService);
      setAcceptanceCriteria(release.acceptanceCriteria);
      setRequirementId(release.requirementId);
      setProcessId(release.processId);
      setEquipmentIds(release.equipmentIds);
      setDocuments(release.documents);
      setStatus(release.status);
    } else {
      resetForm();
    }
  }, [release, open]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setAiSummary("");
    setProductService("");
    setAcceptanceCriteria("");
    setRequirementId("");
    setProcessId("");
    setEquipmentIds([]);
    setDocuments([]);
    setStatus("Draft");
  };

  const handleProcessWithAI = async () => {
    if (!description) return;
    const summary = await summarizeText(description);
    setAiSummary(summary);
  };

  const handleClearAI = () => {
    setAiSummary("");
  };

  const handleSubmit = async () => {
    if (!title || !description || !productService || !acceptanceCriteria || !requirementId || !processId) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);

    try {
      const releaseData = {
        title,
        description,
        aiSummary,
        productService,
        acceptanceCriteria,
        requirementId,
        processId,
        equipmentIds,
        documents,
        status: "UnderVerification" as ReleaseStatus,
        verificationResults: {
          isCompliant: null,
          notes: "",
          evidence: []
        }
      };

      if (release) {
        await updateRelease({ ...release, ...releaseData });
        toast.success("Liberação atualizada com sucesso");
      } else {
        await createRelease(releaseData);
        toast.success("Liberação criada com sucesso");
      }

      onOpenChange(false);
      resetForm();
    } catch (error) {
      console.error("Erro ao salvar liberação:", error);
      toast.error("Ocorreu um erro ao salvar a liberação");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mock data for select options
  const requirementOptions = [
    { id: "req-001", name: "REQ-001: Sistema de controle de qualidade" },
    { id: "req-002", name: "REQ-002: Revisão da política de segurança" },
    { id: "req-003", name: "REQ-003: Plataforma de treinamento online" },
  ];

  const processOptions = [
    { id: "proc-001", name: "PROC-001: Produção de componentes eletrônicos" },
    { id: "proc-002", name: "PROC-002: Desenvolvimento de software" },
    { id: "proc-003", name: "PROC-003: Manutenção preventiva" },
  ];

  const equipmentOptions = [
    { id: "equip-001", name: "EQ-001: Multímetro digital" },
    { id: "equip-002", name: "EQ-002: Medidor de torque" },
    { id: "equip-003", name: "EQ-003: Sistema de inspeção visual" },
  ];

  const documentOptions = [
    { id: "doc-001", name: "DOC-001: Procedimento de liberação" },
    { id: "doc-002", name: "DOC-002: Checklist de inspeção" },
    { id: "doc-003", name: "DOC-003: Formulário de testes" },
    { id: "doc-004", name: "DOC-004: Manual de qualidade" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{release ? "Editar Liberação" : "Nova Liberação"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título da liberação"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requirementId">Requisito do Cliente</Label>
              <Select value={requirementId} onValueChange={setRequirementId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um requisito" />
                </SelectTrigger>
                <SelectContent>
                  {requirementOptions.map((req) => (
                    <SelectItem key={req.id} value={req.id}>
                      {req.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="processId">Processo Operacional</Label>
            <Select value={processId} onValueChange={setProcessId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um processo" />
              </SelectTrigger>
              <SelectContent>
                {processOptions.map((proc) => (
                  <SelectItem key={proc.id} value={proc.id}>
                    {proc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <AITextField
            label="Descrição"
            value={description}
            onChange={setDescription}
            onAIProcess={handleProcessWithAI}
            onClear={handleClearAI}
            aiResult={aiSummary}
            isLoading={isLoading}
            placeholder="Descreva a liberação detalhadamente"
            rows={5}
          />

          <div className="space-y-2">
            <Label htmlFor="productService">Produto/Serviço</Label>
            <Input
              id="productService"
              value={productService}
              onChange={(e) => setProductService(e.target.value)}
              placeholder="Produto ou serviço a ser liberado"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="acceptanceCriteria">Critérios de Aceitação</Label>
            <Textarea
              id="acceptanceCriteria"
              value={acceptanceCriteria}
              onChange={(e) => setAcceptanceCriteria(e.target.value)}
              placeholder="Critérios detalhados para aceitação"
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="equipmentIds">Equipamentos de Medição</Label>
            <Select value="demo-value">
              <SelectTrigger>
                <SelectValue placeholder="Selecione equipamentos" />
              </SelectTrigger>
              <SelectContent>
                {equipmentOptions.map((eq) => (
                  <SelectItem key={eq.id} value={eq.id}>
                    {eq.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="text-xs text-muted-foreground">
              Nota: Em uma aplicação real, este seria um componente MultiSelect
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="documents">Documentos Relacionados</Label>
            <Select value="demo-value">
              <SelectTrigger>
                <SelectValue placeholder="Selecione documentos" />
              </SelectTrigger>
              <SelectContent>
                {documentOptions.map((doc) => (
                  <SelectItem key={doc.id} value={doc.id}>
                    {doc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="text-xs text-muted-foreground">
              Nota: Em uma aplicação real, este seria um componente MultiSelect
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : release ? "Atualizar" : "Criar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
