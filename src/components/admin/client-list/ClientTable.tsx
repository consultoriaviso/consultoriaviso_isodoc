
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { ClientTableHeader } from "./ClientTableHeader";
import { ClientTableRow } from "./ClientTableRow";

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

interface ClientTableProps {
  clients: Client[];
  onVisualizar: (client: Client) => void;
  onEditar: (client: Client) => void;
  onDesativar: (client: Client) => void;
  onAcessoSistema: (client: Client) => void;
  onAlterarSenha?: (client: Client) => void;
  onExcluir?: (client: Client) => void;
  onReenviarCredenciais?: (client: Client) => void;
}

export function ClientTable({ 
  clients, 
  onVisualizar, 
  onEditar, 
  onDesativar, 
  onAcessoSistema,
  onAlterarSenha,
  onExcluir,
  onReenviarCredenciais,
}: ClientTableProps) {
  return (
    <div className="rounded-md border bg-white">
      <Table>
        <ClientTableHeader />
        <TableBody>
          {clients.length > 0 ? (
            clients.map((client) => (
              <ClientTableRow
                key={client.id}
                client={client}
                onVisualizar={onVisualizar}
                onEditar={onEditar}
                onDesativar={onDesativar}
                onAcessoSistema={onAcessoSistema}
                onAlterarSenha={onAlterarSenha}
                onExcluir={onExcluir}
                onReenviarCredenciais={onReenviarCredenciais}
              />
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-4 text-muted-foreground">
                Nenhum cliente encontrado
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
