
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, ArrowRight, Search, Plus } from "lucide-react";
import { toast } from "sonner";

interface Client {
  id: string;
  name: string;
  responsibleName: string;
  email: string;
  phone?: string;
}

interface SurveyRecipientsStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function SurveyRecipientsStep({ data, onNext, onBack }: SurveyRecipientsStepProps) {
  const [selectedClients, setSelectedClients] = useState<string[]>(data.recipients || []);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddClient, setShowAddClient] = useState(false);
  const [newClient, setNewClient] = useState({
    name: "",
    responsibleName: "",
    email: "",
    phone: ""
  });

  // Mock clients data - in real app this would come from an API
  const mockClients: Client[] = [
    {
      id: "1",
      name: "Empresa ABC Ltda",
      responsibleName: "João Silva",
      email: "joao@empresaabc.com",
      phone: "(11) 99999-9999"
    },
    {
      id: "2",
      name: "Indústria XYZ S.A.",
      responsibleName: "Maria Santos",
      email: "maria@industriaxyz.com",
      phone: "(11) 88888-8888"
    },
    {
      id: "3",
      name: "Comércio 123 ME",
      responsibleName: "Pedro Alves",
      email: "pedro@comercio123.com",
      phone: "(11) 77777-7777"
    },
    {
      id: "4",
      name: "Serviços Rápidos Ltda",
      responsibleName: "Ana Oliveira",
      email: "ana@servicosrapidos.com",
      phone: "(11) 66666-6666"
    }
  ];

  const filteredClients = mockClients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.responsibleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleClientToggle = (clientId: string) => {
    setSelectedClients(prev =>
      prev.includes(clientId)
        ? prev.filter(id => id !== clientId)
        : [...prev, clientId]
    );
  };

  const handleSelectAll = () => {
    if (selectedClients.length === filteredClients.length) {
      setSelectedClients([]);
    } else {
      setSelectedClients(filteredClients.map(client => client.id));
    }
  };

  const handleAddClient = () => {
    if (!newClient.name || !newClient.responsibleName || !newClient.email) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    // In real app, this would save to database
    toast.success("Cliente adicionado com sucesso!");
    setNewClient({ name: "", responsibleName: "", email: "", phone: "" });
    setShowAddClient(false);
  };

  const handleNext = () => {
    if (selectedClients.length === 0) {
      toast.error("Selecione pelo menos um cliente para receber a pesquisa");
      return;
    }

    const selectedClientsData = mockClients.filter(client => 
      selectedClients.includes(client.id)
    );

    onNext({ recipients: selectedClientsData });
  };

  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto bg-white">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Selecionar Destinatários</h3>
          <p className="text-sm text-muted-foreground">
            Escolha os clientes que receberão a pesquisa de satisfação
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowAddClient(!showAddClient)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Cliente
        </Button>
      </div>

      {showAddClient && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Adicionar Novo Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Nome da Empresa *</Label>
                <Input
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  placeholder="Nome da empresa"
                />
              </div>
              <div>
                <Label>Responsável *</Label>
                <Input
                  value={newClient.responsibleName}
                  onChange={(e) => setNewClient({ ...newClient, responsibleName: e.target.value })}
                  placeholder="Nome do responsável"
                />
              </div>
              <div>
                <Label>E-mail *</Label>
                <Input
                  type="email"
                  value={newClient.email}
                  onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                  placeholder="email@empresa.com"
                />
              </div>
              <div>
                <Label>Telefone</Label>
                <Input
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  placeholder="(11) 99999-9999"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowAddClient(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddClient}>
                Adicionar Cliente
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" onClick={handleSelectAll}>
            {selectedClients.length === filteredClients.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
          </Button>
        </div>

        <div className="text-sm text-muted-foreground">
          {selectedClients.length} de {filteredClients.length} clientes selecionados
        </div>

        <div className="space-y-2">
          {filteredClients.map((client) => (
            <Card key={client.id} className="p-4">
              <div className="flex items-center space-x-3">
                <Checkbox
                  checked={selectedClients.includes(client.id)}
                  onCheckedChange={() => handleClientToggle(client.id)}
                />
                <div className="flex-1">
                  <div className="font-medium">{client.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {client.responsibleName} • {client.email}
                    {client.phone && ` • ${client.phone}`}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredClients.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>Nenhum cliente encontrado.</p>
            <p className="text-sm">Ajuste sua busca ou adicione um novo cliente.</p>
          </div>
        )}
      </div>

      <div className="flex justify-between pt-6 border-t">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <Button onClick={handleNext}>
          Avançar para E-mail
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
