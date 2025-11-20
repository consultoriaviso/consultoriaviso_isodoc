
import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Ticket } from "@/types/support";
import { SupabaseClientWithFunctions } from "@/types/supabase-extensions";

export const Helpdesk = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  // Fetch all support tickets from the database using the RPC function
  const fetchSupportTickets = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await (supabase as unknown as SupabaseClientWithFunctions)
        .rpc('get_all_support_tickets');
        
      if (error) {
        console.error("Error fetching support tickets:", error);
        toast.error("Erro ao carregar tickets de suporte");
        return;
      }
      
      setTickets(data as Ticket[]);
    } catch (err) {
      console.error("Exception when fetching support tickets:", err);
      toast.error("Erro ao carregar tickets de suporte");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupportTickets();
  }, []);

  // Handle status change for tickets using the new RPC function
  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    try {
      const { data, error } = await (supabase as unknown as SupabaseClientWithFunctions)
        .rpc('update_ticket_status', { 
          ticket_id: ticketId,
          new_status: newStatus
        });
        
      if (error) {
        console.error("Error updating ticket status:", error);
        toast.error("Erro ao atualizar status do ticket");
        return;
      }
      
      if (data) {
        // Update local state
        setTickets(tickets.map(ticket => 
          ticket.id === ticketId 
            ? { 
                ...ticket, 
                status: newStatus as Ticket['status'], 
                last_response_at: newStatus === 'Em andamento' ? new Date().toISOString() : ticket.last_response_at 
              } 
            : ticket
        ));
        
        toast.success("Status do ticket atualizado com sucesso");
      } else {
        toast.error("Você não tem permissão para atualizar este ticket");
      }
    } catch (err) {
      console.error("Exception when updating ticket status:", err);
      toast.error("Erro ao atualizar status do ticket");
    }
  };

  // Filter tickets based on search query, status and priority filters
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = 
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.email.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Helper functions for badges
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Alta":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">{priority}</Badge>;
      case "Média":
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200">{priority}</Badge>;
      case "Baixa":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">{priority}</Badge>;
      default:
        return <Badge>{priority}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Aberto":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200">{status}</Badge>;
      case "Em andamento":
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100 border-purple-200">{status}</Badge>;
      case "Resolvido":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">{status}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-gray-100 dark:bg-slate-900 w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar />
          
          <main className="flex-1 overflow-y-auto px-6 py-4">
            <div>
              <div className="mb-4">
                <Button variant="link" onClick={() => window.location.assign('/dashboard')} className="px-0">
                  ◀ Voltar ao Painel de Controle
                </Button>
              </div>
              <h1 className="text-2xl font-bold mb-4">Central de Suporte</h1>
              
              <Card className="mb-6">
                <CardHeader className="pb-3">
                  <CardTitle>Gerenciamento de Tickets</CardTitle>
                  <CardDescription>
                    Visualize e gerencie todos os tickets de suporte submetidos pelos usuários.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1">
                      <Input
                        placeholder="Buscar por assunto, usuário ou email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div className="w-full md:w-64">
                      <Select
                        value={statusFilter}
                        onValueChange={setStatusFilter}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Filtrar por status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos os status</SelectItem>
                          <SelectItem value="Aberto">Aberto</SelectItem>
                          <SelectItem value="Em andamento">Em andamento</SelectItem>
                          <SelectItem value="Resolvido">Resolvido</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-full md:w-64">
                      <Select
                        value={priorityFilter}
                        onValueChange={setPriorityFilter}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Filtrar por prioridade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas as prioridades</SelectItem>
                          <SelectItem value="Alta">Alta</SelectItem>
                          <SelectItem value="Média">Média</SelectItem>
                          <SelectItem value="Baixa">Baixa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={fetchSupportTickets}
                      className="md:w-auto"
                    >
                      Atualizar
                    </Button>
                  </div>
                  
                  {loading ? (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                  ) : filteredTickets.length === 0 ? (
                    <div className="text-center p-8 text-muted-foreground">
                      Nenhum ticket encontrado com os filtros selecionados.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Assunto</TableHead>
                            <TableHead>Usuário</TableHead>
                            <TableHead>Prioridade</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Data</TableHead>
                            <TableHead>Ações</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredTickets.map((ticket) => (
                            <TableRow key={ticket.id}>
                              <TableCell className="font-medium">{ticket.subject}</TableCell>
                              <TableCell>{ticket.user_name}</TableCell>
                              <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                              <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                              <TableCell>
                                {new Date(ticket.created_at).toLocaleDateString('pt-BR')}
                              </TableCell>
                              <TableCell>
                                <Select
                                  value={ticket.status}
                                  onValueChange={(value) => handleStatusChange(ticket.id, value)}
                                >
                                  <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Alterar status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Aberto">Aberto</SelectItem>
                                    <SelectItem value="Em andamento">Em andamento</SelectItem>
                                    <SelectItem value="Resolvido">Resolvido</SelectItem>
                                  </SelectContent>
                                </Select>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Helpdesk;
