
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ConfirmationDialogProps {
  title: string;
  description: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  reasonRequired?: boolean;
  reason?: string;
  onReasonChange?: (reason: string) => void;
}

export function ConfirmationDialog({
  title,
  description,
  open,
  onOpenChange,
  onConfirm,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  reasonRequired = false,
  reason = "",
  onReasonChange,
}: ConfirmationDialogProps) {
  const handleConfirm = () => {
    if (reasonRequired && !reason.trim()) {
      return;
    }
    onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {reasonRequired && onReasonChange && (
          <div className="py-4">
            <Label htmlFor="reason" className="mb-2 block">
              Motivo <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Informe o motivo desta ação"
              className="min-h-24"
              required
            />
            {reason.trim() === "" && (
              <p className="text-red-500 text-sm mt-1">
                O motivo é obrigatório
              </p>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={reasonRequired && !reason.trim()}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
