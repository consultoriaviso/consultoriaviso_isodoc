import * as React from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { PlusCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

import { ClientDetailsDialog } from "@/components/admin/ClientDetailsDialog";
import { ClientEditDialog } from "@/components/admin/ClientEditDialog";
import { ConfirmDeactivateDialog } from "@/components/admin/ConfirmDeactivateDialog";
import { ClientSearchBar } from "@/components/admin/client-list/ClientSearchBar";
import { ClientTable } from "@/components/admin/client-list/ClientTable";
import { SystemAccessDialog } from "@/components/admin/client-list/SystemAccessDialog";
import { ChangePasswordDialog } from "@/components/admin/client-list/ChangePasswordDialog";

interface Client {
  id: string;
  name: string;
  nome_fantasia: string;
  email: string;
  plan: string;
  status: string;
  usersCount: number;
  createdAt: string;
  url_personalizada: string;
  cnpj?: string;
  endereco_completo?: string;
  // Adicionar campos de endereço individuais
  endereco_logradouro?: string;
  endereco_numero?: string;
  endereco_complemento?: string;
  endereco_bairro?: string;
  endereco_cidade?: string;
  endereco_estado?: string;
  endereco_cep?: string;
  contacts?: Array<{
    nome: string;
    telefone: string;
    email: string;
    cargo: string;
    is_master: boolean;
  }>;
}

export default function ClientsList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeactivate, setShowDeactivate] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientForSystem, setClientForSystem] = useState<Client | null>(null);
  const [showSystemDialog, setShowSystemDialog] = useState(false);
  const [clientForPassword, setClientForPassword] = useState<Client | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  // Carregar clientes do banco de dados
  const loadClients = async () => {
    try {
      setLoading(true);
      
      // Busca via Edge Function (Service Role) para contornar RLS
      const resp = await (supabase as any).functions.invoke('admin-clients-list', { body: {} })
      if (resp?.data?.error) {
        console.error('Erro ao carregar clientes:', resp.data.error)
        toast.error('Erro ao carregar clientes')
        return
      }
      const rows = resp?.data?.clients || []
      const mapped: Client[] = rows.map((client: any) => ({
        id: client.id,
        name: client.name,
        nome_fantasia: client.nome_fantasia,
        email: client.email || 'Não informado',
        plan: client.plan || 'Não definido',
        status: client.status || 'active',
        usersCount: client.usersCount || 0,
        createdAt: new Date(client.createdAt).toLocaleDateString('pt-BR'),
        url_personalizada: client.url_personalizada || '',
        cnpj: client.cnpj || '',
        endereco_completo: client.endereco_completo || '',
        endereco_logradouro: client.endereco_logradouro || '',
        endereco_numero: client.endereco_numero || '',
        endereco_complemento: client.endereco_complemento || '',
        endereco_bairro: client.endereco_bairro || '',
        endereco_cidade: client.endereco_cidade || '',
        endereco_estado: client.endereco_estado || '',
        endereco_cep: client.endereco_cep || '',
        contacts: client.contacts || []
      }))
      setClients(mapped)
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      toast.error('Erro ao carregar clientes');
    } finally {
      setLoading(false);
    }
  };

  // Carregar clientes ao montar o componente
  useEffect(() => {
    loadClients();
  }, []);

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.nome_fantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Handler das ações ---
  function handleVisualizar(client: Client) {
    setSelectedClient(client);
    setShowDetails(true);
  }
  
  function handleEditar(client: Client) {
    setSelectedClient(client);
    setShowEdit(true);
  }
  
  function handleDesativar(client: Client) {
    setSelectedClient(client);
    setShowDeactivate(true);
  }

  function handleExcluir(client: Client) {
    setSelectedClient(client);
    setShowDelete(true);
  }

  function handleAlterarSenha(client: Client) {
    setClientForPassword(client);
    setShowPasswordDialog(true);
  }
  
  async function handleConfirmDesativar() {
    if (!selectedClient) return;

    try {
      const newStatus = selectedClient.status === "active" ? "inactive" : "active";
      
      const { error } = await supabase
        .from('clients')
        .update({ status: newStatus })
        .eq('id', selectedClient.id);

      if (error) {
        console.error('Erro ao atualizar status:', error);
        toast.error('Erro ao atualizar status do cliente');
        return;
      }

      // Atualizar lista local
      setClients(clients => clients.map(c =>
        c.id === selectedClient.id
          ? { ...c, status: newStatus }
          : c
      ));
      
      toast.success(
        newStatus === "active"
          ? "Cliente reativado com sucesso!"
          : "Cliente desativado com sucesso!"
      );
      
      setShowDeactivate(false);
      setSelectedClient(null);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast.error('Erro ao atualizar status do cliente');
    }
  }
  
  async function handleEditSave(data: Partial<Client>) {
    if (!selectedClient) return;

    try {
      console.log('=== DEBUG: Dados recebidos ===');
      console.log('Data completa:', data);
      console.log('Endereço específico:', {
        endereco_logradouro: data.endereco_logradouro,
        endereco_numero: data.endereco_numero,
        endereco_complemento: data.endereco_complemento,
        endereco_bairro: data.endereco_bairro,
        endereco_cidade: data.endereco_cidade,
        endereco_estado: data.endereco_estado,
        endereco_cep: data.endereco_cep
      });
  
      // 1. Atualização via Edge Function (Service Role) para evitar RLS/recursão
      const updatePayload = {
        name: data.name || selectedClient.name,
        nome_fantasia: data.nome_fantasia || selectedClient.nome_fantasia,
        cnpj: data.cnpj || selectedClient.cnpj,
        plan: data.plan || selectedClient.plan,
        subscription_status: (data as any).subscription_status || (selectedClient as any).subscription_status,
        payment_status: (data as any).payment_status || (selectedClient as any).payment_status,
        endereco_logradouro: data.endereco_logradouro ?? selectedClient.endereco_logradouro ?? null,
        endereco_numero: data.endereco_numero ?? selectedClient.endereco_numero ?? null,
        endereco_complemento: data.endereco_complemento ?? selectedClient.endereco_complemento ?? null,
        endereco_bairro: data.endereco_bairro ?? selectedClient.endereco_bairro ?? null,
        endereco_cidade: data.endereco_cidade ?? selectedClient.endereco_cidade ?? null,
        endereco_estado: data.endereco_estado ?? selectedClient.endereco_estado ?? null,
        endereco_cep: data.endereco_cep ?? selectedClient.endereco_cep ?? null,
      };

      const resp = await (supabase as any).functions.invoke('admin-client-update', {
        body: { client_id: selectedClient.id, update_payload: updatePayload, contacts: data.contacts || selectedClient.contacts || [] }
      })
      if (resp?.data?.error) {
        console.error('Erro ao atualizar cliente:', resp.data.error)
        toast.error('Erro ao atualizar cliente: ' + resp.data.error)
        return
      }

      // 2. Atualizar lista local imediatamente com o retorno
      const updated = resp?.data?.updated || {}
      setClients(clients => clients.map(c =>
        c.id === selectedClient.id
          ? {
              ...c,
              name: updated.name ?? updatePayload.name ?? c.name,
              nome_fantasia: updated.nome_fantasia ?? updatePayload.nome_fantasia ?? c.nome_fantasia,
              plan: updated.plan ?? updated.plano ?? updatePayload.plan ?? c.plan,
              subscription_status: updated.subscription_status ?? updatePayload.subscription_status ?? (c as any).subscription_status,
              payment_status: updated.payment_status ?? updatePayload.payment_status ?? (c as any).payment_status,
              endereco_logradouro: updated.endereco_logradouro ?? updatePayload.endereco_logradouro ?? c.endereco_logradouro,
              endereco_numero: updated.endereco_numero ?? updatePayload.endereco_numero ?? c.endereco_numero,
              endereco_complemento: updated.endereco_complemento ?? updatePayload.endereco_complemento ?? c.endereco_complemento,
              endereco_bairro: updated.endereco_bairro ?? updatePayload.endereco_bairro ?? c.endereco_bairro,
              endereco_cidade: updated.endereco_cidade ?? updatePayload.endereco_cidade ?? c.endereco_cidade,
              endereco_estado: updated.endereco_estado ?? updatePayload.endereco_estado ?? c.endereco_estado,
              endereco_cep: updated.endereco_cep ?? updatePayload.endereco_cep ?? c.endereco_cep,
              contacts: (data.contacts || c.contacts)
            }
          : c
      ))
      // Manter atualização otimista; sincronização será feita em próxima navegação
      
      // Verificar se o cliente foi atualizado corretamente
      const { data: updatedClient } = await supabase
        .from('clients')
        .select('*')
        .eq('id', selectedClient.id)
        .single();
      
      console.log('=== DEBUG: Cliente após atualização ===');
      console.log(updatedClient);
      
      toast.success("Cliente atualizado com sucesso!");
      setShowEdit(false);
      setSelectedClient(null);
    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      toast.error('Erro ao atualizar cliente');
    }
  }

  // --- Acesso ao Sistema ---
  function handleAcessoSistema(client: Client) {
    setClientForSystem(client);
    setShowSystemDialog(true);
  }

  function closeSystemDialog() {
    setClientForSystem(null);
    setShowSystemDialog(false);
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="container py-10">
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Carregando clientes...</span>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="mb-4">
          <Button variant="link" onClick={() => navigate('/dashboard')} className="px-0">
            ◀ Voltar ao Painel de Controle
          </Button>
        </div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Clientes</h1>
            <p className="text-muted-foreground">
              Gerencie os clientes da plataforma SaaS
            </p>
          </div>
          <Button onClick={() => navigate("/admin/clients/new")}>
            <PlusCircle className="mr-2 h-4 w-4" /> Novo Cliente
          </Button>
        </div>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Lista de Clientes</CardTitle>
            <CardDescription>
              Total de {filteredClients.length} clientes cadastrados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClientSearchBar 
              searchTerm={searchTerm} 
              onSearchChange={setSearchTerm} 
            />

            <ClientTable
              clients={filteredClients}
              onVisualizar={handleVisualizar}
              onEditar={handleEditar}
              onDesativar={handleDesativar}
              onAcessoSistema={handleAcessoSistema}
              onAlterarSenha={handleAlterarSenha}
              onExcluir={handleExcluir}
            />
          </CardContent>
        </Card>
      </div>

      {/* Modais Dialog */}
      <ClientDetailsDialog 
        open={showDetails} 
        client={selectedClient} 
        onClose={() => setShowDetails(false)} 
      />
      <ClientEditDialog 
        open={showEdit} 
        client={selectedClient} 
        onClose={() => setShowEdit(false)} 
        onSave={handleEditSave} 
      />
      <ConfirmDeactivateDialog 
        open={showDeactivate} 
        client={selectedClient} 
        onClose={() => setShowDeactivate(false)} 
        onConfirm={handleConfirmDesativar} 
      />

      {/* Modal "Acesso ao Sistema" */}
      <SystemAccessDialog
        open={showSystemDialog}
        client={clientForSystem}
        onClose={closeSystemDialog}
      />

      {/* Modal "Alterar Senha" */}
      <ChangePasswordDialog
        open={showPasswordDialog}
        client={clientForPassword ? { id: clientForPassword.id, name: clientForPassword.name } : null}
        onClose={() => { setShowPasswordDialog(false); setClientForPassword(null); }}
      />
      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir cliente</DialogTitle>
            <DialogDescription>
              Esta ação é irreversível. Use para remover clientes sem dados. Clientes com registros devem ser suspensos.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <p>Cliente: <b>{selectedClient?.name}</b></p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDelete(false)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!selectedClient) return;
                const { data, error } = await (supabase as any).functions.invoke('admin-client-delete', { body: { client_id: selectedClient.id, force: true } })
                if (error || data?.error) {
                  const errCode = data?.error || error?.message || 'unknown_error'
                  if (errCode === 'dependencies_found') {
                    toast.error('Cliente possui dependências. Cliente será suspenso.');
                    return
                  } else {
                    toast.error('Erro ao excluir cliente: ' + errCode)
                  }
                  return
                }
                if (data?.suspended) {
                  const appliedStatus = data?.status || 'inactive'
                  setClients(clients => clients.map(c => c.id === selectedClient.id ? { ...c, status: appliedStatus } : c))
                  toast.success('Cliente suspenso')
                } else {
                  setClients(clients => clients.filter(c => c.id !== selectedClient.id))
                  toast.success('Cliente excluído')
                }
                setShowDelete(false)
                setSelectedClient(null)
              }}
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
