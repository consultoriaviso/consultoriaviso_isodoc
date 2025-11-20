
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

interface Client {
  id: string;
  name: string;
  url_personalizada: string;
}

interface SystemAccessDialogProps {
  open: boolean;
  client: Client | null;
  onClose: () => void;
}

export function SystemAccessDialog({ open, client, onClose }: SystemAccessDialogProps) {
  if (!client) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Acesso ao Sistema do Cliente</DialogTitle>
          <DialogDescription>
            <span>
              Você está prestes a acessar o sistema do cliente <b>{client.name}</b> para manutenção administrativa.
              Não será necessário fazer login no sistema do cliente.
              <br /><br />
              <b>URL do cliente:</b> <a href={`https://isodoc.com.br/${client.url_personalizada}`} target="_blank" rel="noopener noreferrer" className="text-primary underline">isodoc.com.br/{client.url_personalizada}</a>
            </span>
          </DialogDescription>
        </DialogHeader>
        <div>
          <p className="text-sm text-muted-foreground">Recomenda-se registrar a ação para fins de auditoria e segurança.</p>
        </div>
        <DialogFooter>
          <Button onClick={onClose} variant="outline">Cancelar</Button>
          <a
            href={`https://isodoc.com.br/${client.url_personalizada}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-primary text-white rounded hover:bg-primary/80"
            onClick={onClose}
          >
            Acessar Sistema
            <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
