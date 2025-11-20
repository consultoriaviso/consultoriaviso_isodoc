
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ExternalLink, Copy, Link, KeyRound, Trash } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Client {
  id: string;
  name: string;
  email: string;
  plan: string;
  status: string;
  usersCount: number;
  createdAt: string;
  url_personalizada: string;
}

interface ClientTableRowProps {
  client: Client;
  onVisualizar: (client: Client) => void;
  onEditar: (client: Client) => void;
  onDesativar: (client: Client) => void;
  onAcessoSistema: (client: Client) => void;
  onAlterarSenha?: (client: Client) => void;
  onExcluir?: (client: Client) => void;
  onReenviarCredenciais?: (client: Client) => void;
}

export function ClientTableRow({ 
  client, 
  onVisualizar, 
  onEditar, 
  onDesativar, 
  onAcessoSistema,
  onAlterarSenha,
  onExcluir,
  onReenviarCredenciais,
}: ClientTableRowProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">Ativo</Badge>;
      case "inactive":
        return <Badge variant="destructive">Inativo</Badge>;
      case "trial":
        return <Badge variant="outline" className="border-amber-500 text-amber-500">Trial</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("URL copiada para a área de transferência!");
  };

  const openClientUrl = (urlPersonalizada: string) => {
    const fullUrl = `https://app.isodoc.com.br/${urlPersonalizada}`;
    window.open(fullUrl, '_blank');
  };

  const generateTempPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let p = '';
    for (let i = 0; i < 12; i++) p += chars[Math.floor(Math.random() * chars.length)];
    return p;
  };

  const handleResendCredentials = async () => {
    try {
      // Remover normalização automática para evitar falhas de parsing

      const temp = generateTempPassword();
      const setResp = await (supabase as any).functions.invoke('admin-set-master-password', {
        body: { client_id: client.id, new_password: temp }
      });
      if (setResp?.data?.error) {
        toast.error('Erro ao definir senha temporária: ' + (setResp.data.error?.message || setResp.data.error));
        return;
      }
      const mailResp = await (supabase as any).functions.invoke('admin-resend-credentials', {
        body: { client_id: client.id, temp_password: temp }
      });
      if (mailResp?.data?.error) {
        toast.error('Erro ao enviar e-mail de credenciais: ' + (mailResp.data.error?.message || mailResp.data.error));
        return;
      }
      toast.success('Credenciais reenviadas ao master. Senha temporária gerada.');
    } catch (e: any) {
      console.error('Falha ao reenviar credenciais:', e);
      toast.error('Falha ao reenviar credenciais');
    }
  };

  return (
    <TableRow>
      <TableCell className="font-medium">{client.name}</TableCell>
      <TableCell>{client.email}</TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-auto p-1 text-primary hover:text-primary/80"
            onClick={() => openClientUrl(client.url_personalizada)}
          >
            <Link className="h-3 w-3 mr-1" />
            app.isodoc.com.br/{client.url_personalizada}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-auto p-1"
            onClick={() => copyToClipboard(`https://app.isodoc.com.br/${client.url_personalizada}`)}
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      </TableCell>
      <TableCell>{client.plan}</TableCell>
      <TableCell>{getStatusBadge(client.status)}</TableCell>
      <TableCell>{client.usersCount}</TableCell>
      <TableCell>{new Date(client.createdAt).toLocaleDateString()}</TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Ações</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onVisualizar(client)}>
              Visualizar dados
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEditar(client)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDesativar(client)} className="text-red-600">
              Desativar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAlterarSenha && onAlterarSenha(client)}>
              <KeyRound className="h-4 w-4 mr-1 inline" />
              Alterar senha (master)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onReenviarCredenciais ? onReenviarCredenciais(client) : handleResendCredentials()}>
              Reenviar credenciais (master)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExcluir && onExcluir(client)} className="text-red-600">
              <Trash className="h-4 w-4 mr-1 inline" />
              Excluir cliente
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAcessoSistema(client)}>
              <ExternalLink className="h-4 w-4 mr-1 inline" />
              Acesso ao sistema
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}
