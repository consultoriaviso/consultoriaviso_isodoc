
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AITextField } from "@/components/management-review/AITextField";
import { useHuggingFaceAI } from "@/hooks/useHuggingFaceAI";
import { CustomerRequirement, RequirementStatus } from "@/types/customer-requirement";
import { useCustomerRequirements } from "@/hooks/useCustomerRequirements";
import { toast } from "sonner";

interface RequirementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requirementId: string | null;
}

export function RequirementDialog({ open, onOpenChange, requirementId }: RequirementDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [productService, setProductService] = useState("");
  const [requirements, setRequirements] = useState("");
  const [deadline, setDeadline] = useState("");
  const [feasibility, setFeasibility] = useState<{ isFeasible: boolean | null; notes: string }>({
    isFeasible: null,
    notes: "",
  });
  const [resources, setResources] = useState("");
  const [clientId, setClientId] = useState("");
  const [status, setStatus] = useState<RequirementStatus>("Draft");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { summarizeText, isLoading } = useHuggingFaceAI();
  const { createRequirement, updateRequirement, getRequirementById, mockClients } = useCustomerRequirements();

  useEffect(() => {
    if (requirementId) {
      const requirement = getRequirementById(requirementId);
      if (requirement) {
        setTitle(requirement.title);
        setDescription(requirement.description);
        setAiSummary(requirement.aiSummary || "");
        setProductService(requirement.productService);
        setRequirements(requirement.requirements);
        setDeadline(requirement.deadline);
        setFeasibility(requirement.feasibility);
        setResources(requirement.resources || "");
        setClientId(requirement.clientId);
        setStatus(requirement.status);
      }
    } else {
      resetForm();
    }
  }, [requirementId, getRequirementById, open]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setAiSummary("");
    setProductService("");
    setRequirements("");
    setDeadline("");
    setFeasibility({ isFeasible: null, notes: "" });
    setResources("");
    setClientId("");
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
    if (!title || !description || !productService || !requirements || !deadline || !clientId) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);

    try {
      const reqData = {
        title,
        description,
        aiSummary,
        productService,
        requirements,
        deadline,
        feasibility,
        resources,
        clientId,
        status
      };

      if (requirementId) {
        const existingReq = getRequirementById(requirementId);
        if (existingReq) {
          await updateRequirement({ ...existingReq, ...reqData });
          toast.success("Requisito atualizado com sucesso");
        }
      } else {
        await createRequirement(reqData);
        toast.success("Requisito criado com sucesso");
      }

      onOpenChange(false);
      resetForm();
    } catch (error) {
      console.error("Erro ao salvar requisito:", error);
      toast.error("Ocorreu um erro ao salvar o requisito");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{requirementId ? "Editar Requisito" : "Novo Requisito"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título do requisito"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientId">Cliente</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {mockClients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <AITextField
            label="Descrição"
            value={description}
            onChange={setDescription}
            onAIProcess={handleProcessWithAI}
            onClear={handleClearAI}
            aiResult={aiSummary}
            isLoading={isLoading}
            placeholder="Descreva o requisito detalhadamente"
            rows={5}
          />

          <div className="space-y-2">
            <Label htmlFor="productService">Produto/Serviço</Label>
            <Input
              id="productService"
              value={productService}
              onChange={(e) => setProductService(e.target.value)}
              placeholder="Produto ou serviço solicitado"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements">Especificações</Label>
            <Textarea
              id="requirements"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Especificações detalhadas do cliente"
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deadline">Prazo de Entrega</Label>
              <Input
                id="deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="resources">Recursos Necessários</Label>
              <Input
                id="resources"
                value={resources}
                onChange={(e) => setResources(e.target.value)}
                placeholder="Recursos necessários para atender o requisito"
              />
            </div>
          </div>

          {requirementId && (
            <div className="space-y-2">
              <Label htmlFor="feasibility">Análise de Viabilidade</Label>
              <div className="grid grid-cols-2 gap-4">
                <Select 
                  value={feasibility.isFeasible === null ? "not-evaluated" : feasibility.isFeasible ? "true" : "false"}
                  onValueChange={(value) => setFeasibility({ 
                    ...feasibility, 
                    isFeasible: value === "not-evaluated" ? null : value === "true"
                  })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="É viável?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not-evaluated">Não avaliado</SelectItem>
                    <SelectItem value="true">Viável</SelectItem>
                    <SelectItem value="false">Não viável</SelectItem>
                  </SelectContent>
                </Select>

                <Textarea
                  value={feasibility.notes}
                  onChange={(e) => setFeasibility({ ...feasibility, notes: e.target.value })}
                  placeholder="Observações sobre viabilidade"
                  rows={1}
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : requirementId ? "Atualizar" : "Criar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
