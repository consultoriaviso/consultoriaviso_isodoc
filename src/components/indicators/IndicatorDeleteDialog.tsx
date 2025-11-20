
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Indicator } from "@/types/indicator";
import { AlertTriangle } from "lucide-react";

interface IndicatorDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  indicator: Indicator | null;
  loading?: boolean;
}

export const IndicatorDeleteDialog = ({ 
  open, 
  onClose, 
  onConfirm, 
  indicator, 
  loading = false 
}: IndicatorDeleteDialogProps) => {
  if (!indicator) return null;

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Confirmar Exclusão
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              Você está prestes a excluir o indicador <strong>"{indicator.name}"</strong>.
            </p>
            
            <div className="p-3 bg-muted rounded-md">
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Processo:</span> {indicator.process}
                </div>
                <div>
                  <span className="font-medium">Normas:</span>
                  <div className="flex gap-1 mt-1">
                    {indicator.applicableStandards?.map((standard) => (
                      <Badge key={standard} variant="outline" className="text-xs">
                        {standard.replace('_', ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="text-destructive text-sm font-medium">
              ⚠️ Esta ação não pode ser desfeita. Todas as medições e histórico relacionados a este indicador também serão perdidos.
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? "Excluindo..." : "Excluir Indicador"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
