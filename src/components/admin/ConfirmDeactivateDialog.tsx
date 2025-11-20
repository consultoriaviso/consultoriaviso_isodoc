
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDeactivateDialogProps {
  open: boolean;
  client: any | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmDeactivateDialog({ open, client, onClose, onConfirm }: ConfirmDeactivateDialogProps) {
  if (!client) return null;
  const isActive = client.status === "active";
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isActive ? "Desativar Cliente" : "Reativar Cliente"}</DialogTitle>
          <DialogDescription>
            {isActive
              ? <>Tem certeza que deseja desativar o cliente <b>{client.name}</b>? Esta ação pode ser revertida posteriormente.</>
              : <>Tem certeza que deseja reativar o cliente <b>{client.name}</b>? O cliente voltará a ter acesso normalmente.</>
            }
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button variant={isActive ? "destructive" : "default"} onClick={onConfirm}>
            {isActive ? "Desativar" : "Reativar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
