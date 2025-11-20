
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useChangeManagement } from "@/hooks/useChangeManagement";
import { ChangeClosure } from "@/types/change-management";

interface ChangeClosureDialogProps {
  changeId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ChangeClosureDialog({ 
  changeId, 
  isOpen, 
  onClose 
}: ChangeClosureDialogProps) {
  const { closeChange, getChange, isLoading } = useChangeManagement();
  const [actionsImplemented, setActionsImplemented] = useState(true);
  const [difficulties, setDifficulties] = useState(false);
  
  const change = getChange(changeId);
  
  const { register, handleSubmit, formState: { errors } } = useForm<{
    details: string;
  }>({
    defaultValues: {
      details: ""
    }
  });

  const onSubmit = async (data: { details: string }) => {
    try {
      const closure: ChangeClosure = {
        actionsImplemented,
        difficulties,
        details: data.details
      };
      
      await closeChange(changeId, closure);
      onClose();
    } catch (error) {
      console.error("Error closing change:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Encerrar Solicitação de Mudança</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">{change?.title}</h3>
            <p className="text-sm text-muted-foreground">Código: {change?.code}</p>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="actionsImplemented" 
                checked={actionsImplemented}
                onCheckedChange={(checked) => setActionsImplemented(checked as boolean)}
              />
              <Label htmlFor="actionsImplemented">Ações Propostas Foram Implementadas?</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="difficulties" 
                checked={difficulties}
                onCheckedChange={(checked) => setDifficulties(checked as boolean)}
              />
              <Label htmlFor="difficulties">Houve Dificuldades?</Label>
            </div>
            
            {(!actionsImplemented || difficulties) && (
              <div className="space-y-2">
                <Label htmlFor="details">Descrição Detalhada</Label>
                <Textarea 
                  id="details"
                  {...register("details", { 
                    required: "Este campo é obrigatório se houver dificuldades ou ações não implementadas"
                  })}
                  placeholder="Forneça detalhes sobre as dificuldades encontradas ou por que as ações não puderam ser implementadas..."
                  className="min-h-[100px]"
                />
                {errors.details && (
                  <p className="text-sm font-medium text-destructive">{errors.details.message}</p>
                )}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Processando..." : "Encerrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
