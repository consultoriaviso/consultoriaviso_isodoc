
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";

interface Client {
  id: string;
  name: string;
  email: string;
  company_name?: string;
  subscription_plan: string;
  subscription_status: string;
  subscription_start_date: string;
  subscription_end_date?: string;
  monthly_value: number;
}

interface PartnerClientsProps {
  partnerId?: string;
}

export function PartnerClients({ partnerId }: PartnerClientsProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Buscar clientes do parceiro
  const fetchClients = async () => {
    setIsLoading(true);
    try {
      if (!partnerId) {
        throw new Error("ID do parceiro é necessário");
      }

      // Usando dados simulados enquanto a tabela clients não existe
      const mockClientes: Client[] = [
        {
          id: "1",
          name: "Empresa ABC Ltda",
          email: "contato@empresaabc.com.br",
          company_name: "Empresa ABC",
          subscription_plan: "Premium",
          subscription_status: "active",
          subscription_start_date: "2023-01-15",
          monthly_value: 299.90
        },
        {
          id: "2",
          name: "XYZ Comércio e Serviços",
          email: "financeiro@xyzcomercio.com.br",
          company_name: "XYZ Comércio",
          subscription_plan: "Básico",
          subscription_status: "trial",
          subscription_start_date: "2023-02-15",
          subscription_end_date: "2023-03-15",
          monthly_value: 99.90
        },
        {
          id: "3",
          name: "Consultoria Jurídica Silva",
          email: "atendimento@cjsilva.adv.br",
          company_name: "CJ Silva",
          subscription_plan: "Premium",
          subscription_status: "active",
          subscription_start_date: "2022-11-10",
          monthly_value: 299.90
        },
        {
          id: "4",
          name: "Clínica Médica Saúde Total",
          email: "admin@saudetotal.com.br",
          company_name: "Saúde Total",
          subscription_plan: "Completo",
          subscription_status: "active",
          subscription_start_date: "2023-03-01",
          monthly_value: 199.90
        },
        {
          id: "5",
          name: "Indústria Metalúrgica Progresso",
          email: "contato@metalurgicaprogresso.com.br",
          company_name: "Metalúrgica Progresso",
          subscription_plan: "Básico",
          subscription_status: "inactive",
          subscription_start_date: "2022-09-20",
          subscription_end_date: "2023-02-20",
          monthly_value: 99.90
        }
      ];
      
      console.log("Usando dados de exemplo para clientes do parceiro:", partnerId);
      setClients(mockClientes);
      setFilteredClients(mockClientes);
    } catch (error: any) {
      console.error("Erro ao buscar clientes do parceiro:", error.message);
      toast.error("Falha ao carregar clientes");
    } finally {
      setIsLoading(false);
    }
  };

  // Aplicar filtro de busca
  useEffect(() => {
    if (clients.length > 0) {
      const filtered = clients.filter(client => {
        return searchTerm === "" || 
          client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (client.company_name && client.company_name.toLowerCase().includes(searchTerm.toLowerCase()));
      });
      
      setFilteredClients(filtered);
    }
  }, [searchTerm, clients]);

  // Carregamento inicial
  useEffect(() => {
    if (partnerId) {
      fetchClients();
    }
  }, [partnerId]);

  // Formatar data para exibição
  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-grow">
            <Input
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-10"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            {searchTerm && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full"
                onClick={() => setSearchTerm("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Plano</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data de Início</TableHead>
              <TableHead>Data de Término</TableHead>
              <TableHead>Mensalidade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-4">
                  <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredClients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-4">
                  Nenhum cliente encontrado
                </TableCell>
              </TableRow>
            ) : (
              filteredClients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>{client.name}</TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell>{client.company_name || "N/A"}</TableCell>
                  <TableCell>{client.subscription_plan}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        client.subscription_status === "active"
                          ? "bg-green-500"
                          : client.subscription_status === "trial"
                          ? "bg-amber-500"
                          : "bg-red-500"
                      }
                    >
                      {client.subscription_status === "active" 
                        ? "Ativo" 
                        : client.subscription_status === "trial"
                        ? "Teste"
                        : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(client.subscription_start_date)}</TableCell>
                  <TableCell>{formatDate(client.subscription_end_date)}</TableCell>
                  <TableCell>R$ {client.monthly_value.toFixed(2)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
