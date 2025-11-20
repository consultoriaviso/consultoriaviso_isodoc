import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface ClientRef {
  id: string;
  name: string;
}

interface ChangePasswordDialogProps {
  open: boolean;
  client: ClientRef | null;
  onClose: () => void;
}

export function ChangePasswordDialog({ open, client, onClose }: ChangePasswordDialogProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);

  if (!client) return null;

  const handleChange = async () => {
    if (!newPassword || newPassword.length < 6) {
      toast.error("Informe uma senha com pelo menos 6 caracteres");
      return;
    }
    if (confirmText !== "ALTERAR") {
      toast.error("Digite ALTERAR para confirmar");
      return;
    }
    try {
      setLoading(true);
      const resp = await (supabase as any).functions.invoke('admin-set-master-password', {
        body: { client_id: client.id, new_password: newPassword }
      });
      if (resp?.error || resp?.data?.error) {
        toast.error(resp?.error?.message || resp?.data?.error || 'Erro ao alterar senha');
        return;
      }
      toast.success("Senha alterada para o usuário master deste cliente");
      onClose();
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao alterar senha');
    } finally {
      setLoading(false);
      setNewPassword("");
      setConfirmText("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Alterar senha do master</DialogTitle>
          <DialogDescription>
            Cliente: <b>{client.name}</b>. Esta ação atualiza a senha do usuário master vinculado ao cliente.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label>Nova senha</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Digite a nova senha" />
          </div>
          <div className="grid gap-2">
            <Label>Confirmar</Label>
            <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="Digite ALTERAR para confirmar" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button onClick={handleChange} disabled={loading}>{loading ? 'Alterando...' : 'Alterar senha'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

