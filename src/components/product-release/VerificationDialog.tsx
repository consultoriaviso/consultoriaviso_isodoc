
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ProductRelease } from "@/types/product-release";
import { useProductReleases } from "@/hooks/useProductReleases";
import { toast } from "sonner";

interface VerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  release?: ProductRelease | null;
}

export function VerificationDialog({ open, onOpenChange, release }: VerificationDialogProps) {
  const [isCompliant, setIsCompliant] = useState<boolean | null>(null);
  const [notes, setNotes] = useState("");
  const [evidence, setEvidence] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { verifyRelease } = useProductReleases();

  useEffect(() => {
    if (release) {
      setIsCompliant(release.verificationResults.isCompliant);
      setNotes(release.verificationResults.notes);
      setEvidence(release.verificationResults.evidence);
    } else {
      resetForm();
    }
  }, [release, open]);

  const resetForm = () => {
    setIsCompliant(null);
    setNotes("");
    setEvidence([]);
  };

  const handleSubmit = async () => {
    if (isCompliant === null) {
      toast.error("Por favor, indique se o produto está conforme ou não");
      return;
    }

    if (!isCompliant && !notes) {
      toast.error("Por favor, forneça notas sobre a não conformidade");
      return;
    }

    setIsSubmitting(true);

    try {
      if (release) {
        // Mock evidence upload (in a real app, this would be file uploads)
        const mockEvidence = ["evidence-" + Date.now() + ".jpg"];
        
        await verifyRelease(release.id, {
          isCompliant,
          notes,
          evidence: mockEvidence
        });
        
        toast.success(
          isCompliant 
            ? "Produto liberado com sucesso!" 
            : "Produto marcado como não conforme"
        );
      }

      onOpenChange(false);
      resetForm();
    } catch (error) {
      console.error("Erro ao verificar liberação:", error);
      toast.error("Ocorreu um erro ao processar a verificação");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!release) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Verificar Liberação: {release.code}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="isCompliant" 
                checked={isCompliant === true}
                onCheckedChange={(checked) => setIsCompliant(checked ? true : false)}
              />
              <Label htmlFor="isCompliant">Produto/serviço conforme?</Label>
            </div>
          </div>

          {isCompliant === false && (
            <div className="space-y-2">
              <Label htmlFor="notes">Observações da Não Conformidade</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalhe o motivo da reprovação"
                rows={4}
                required
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="evidence">Evidências</Label>
            <div className="border border-input rounded-md p-4 text-center">
              <p className="text-sm text-muted-foreground">
                Arraste e solte arquivos aqui ou clique para selecionar
              </p>
              <Button variant="outline" className="mt-2" size="sm">
                Selecionar Arquivos
              </Button>
            </div>
            <div className="text-xs text-muted-foreground">
              Nota: Em uma aplicação real, este seria um componente de upload de arquivos
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Processando..." : "Concluir Verificação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
