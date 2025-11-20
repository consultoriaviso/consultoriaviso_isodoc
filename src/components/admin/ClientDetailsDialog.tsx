
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ClientContact {
  nome: string;
  telefone: string;
  email: string;
  cargo: string;
  is_master: boolean;
}

interface ClientDetailsDialogProps {
  open: boolean;
  client: any | null;
  onClose: () => void;
}

export function ClientDetailsDialog({ open, client, onClose }: ClientDetailsDialogProps) {
  if (!client) return null;

  // Mock compatível com novos campos (adapte conforme necessário)
  const contacts: ClientContact[] = client.contacts || [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Dados do Cliente</DialogTitle>
          <DialogDescription>
            Visualize todos os dados cadastrados do cliente.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <strong>Razão Social:</strong> {client.name}
          </div>
          <div>
            <strong>Nome Fantasia:</strong> {client.nome_fantasia}
          </div>
          <div>
            <strong>CNPJ:</strong> {client.cnpj}
          </div>
          <div>
            <strong>Plano:</strong> {client.plan}
          </div>
          <div>
            <strong>Status:</strong> {client.status === "active" ? "Ativo" : client.status === "inactive" ? "Inativo" : client.status}
          </div>
          <div>
            <strong>Data de Criação:</strong> {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : "-"}
          </div>
          <div>
            <strong>URL Personalizada:</strong> {client.url_personalizada}
          </div>

          <div className="pt-2">
            <h4 className="font-semibold">Endereço</h4>
            <div><strong>Logradouro:</strong> {client.endereco_logradouro}</div>
            <div><strong>Número:</strong> {client.endereco_numero}</div>
            <div><strong>Complemento:</strong> {client.endereco_complemento}</div>
            <div><strong>Bairro:</strong> {client.endereco_bairro}</div>
            <div><strong>Cidade:</strong> {client.endereco_cidade}</div>
            <div><strong>Estado:</strong> {client.endereco_estado}</div>
            <div><strong>CEP:</strong> {client.endereco_cep}</div>
          </div>

          <div className="pt-2">
            <h4 className="font-semibold">Contatos</h4>
            {Array.isArray(contacts) && contacts.length > 0 ? (
              contacts.map((c, idx) => (
                <div key={idx} className="border rounded p-2 mb-2">
                  <div><strong>Nome:</strong> {c.nome}</div>
                  <div><strong>E-mail:</strong> {c.email}</div>
                  <div><strong>Telefone:</strong> {c.telefone}</div>
                  <div><strong>Cargo:</strong> {c.cargo}</div>
                  <div><strong>Master:</strong> {c.is_master ? "Sim" : "Não"}</div>
                </div>
              ))
            ) : (
              <div className="text-muted-foreground">Nenhum contato cadastrado.</div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

