import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/providers/AuthProvider";
import { BarChart, LineChart, PieChart, Users, CreditCard, Package, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export const AdminDashboard = () => {
  const { session } = useAuth();
  const navigate = useNavigate();
  const { stats, recentClients, isLoading, error } = useAdminDashboard();

  // Check if user is the SaaS admin (consultoriaviso@gmail.com)
  if (session?.email !== 'consultoriaviso@gmail.com') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Acesso não autorizado</h1>
        <p className="text-gray-600 mb-6">Você não tem permissão para acessar esta área.</p>
        <button 
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
        >
          Voltar para a página inicial
        </button>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ativo':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Ativo</span>;
      case 'teste':
        return <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs">Teste</span>;
      case 'inativo':
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">Inativo</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">Pendente</span>;
    }
  };

  if (error) {
    return (
      <div className="h-screen flex flex-col">
        <Navbar />
        <SidebarProvider>
          <div className="flex flex-1 overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto bg-secondary p-6">
              <div className="flex flex-col items-center justify-center h-full">
                <h1 className="text-2xl font-bold text-red-600 mb-4">Erro ao carregar dados</h1>
                <p className="text-gray-600">{error}</p>
              </div>
            </main>
          </div>
        </SidebarProvider>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-secondary p-6">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => navigate('/dashboard')} className="text-muted-foreground hover:text-foreground flex items-center">
                <span className="mr-2">◀</span> Voltar ao Painel de Controle
              </button>
              <div></div>
            </div>
            <h1 className="text-2xl font-bold mb-6">Painel Administrativo do SaaS</h1>
            
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Carregando dados...</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Clientes Totais</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalClients}</div>
                      <p className="text-xs text-muted-foreground">
                        Total de clientes cadastrados
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Assinaturas Ativas</CardTitle>
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
                      <p className="text-xs text-muted-foreground">
                        {stats.totalClients > 0 ? ((stats.activeSubscriptions / stats.totalClients) * 100).toFixed(0) : 0}% de conversão
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Receita Mensal</CardTitle>
                      <BarChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">R$ {stats.monthlyRevenue.toFixed(2)}</div>
                      <p className="text-xs text-muted-foreground">
                        Receita recorrente mensal
                      </p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">Usuários em Teste</CardTitle>
                      <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.trialUsers}</div>
                      <p className="text-xs text-muted-foreground">
                        Clientes em período de teste
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Receita Mensal</CardTitle>
                      <CardDescription>Faturamento nos últimos 6 meses</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80">
                      <div className="h-full flex items-center justify-center bg-muted/30 rounded-md">
                        <LineChart className="h-16 w-16 text-muted-foreground" />
                        <p className="ml-4 text-muted-foreground">Gráfico de receita mensal</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Distribuição de Planos</CardTitle>
                      <CardDescription>Assinantes por plano</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80">
                      <div className="h-full flex items-center justify-center bg-muted/30 rounded-md">
                        <PieChart className="h-16 w-16 text-muted-foreground" />
                        <p className="ml-4 text-muted-foreground">Gráfico de distribuição por plano</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Clientes Recentes</CardTitle>
                    <CardDescription>Últimos clientes cadastrados na plataforma</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                          <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Cliente</th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Plano</th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Status</th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Data</th>
                          </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                          {recentClients.length > 0 ? (
                            recentClients.map((client) => (
                              <tr key={client.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <td className="p-4 align-middle">{client.name}</td>
                                <td className="p-4 align-middle">{client.plano || 'Não definido'}</td>
                                <td className="p-4 align-middle">{getStatusBadge(client.status)}</td>
                                <td className="p-4 align-middle">
                                  {format(new Date(client.created_at), 'dd/MM/yyyy', { locale: ptBR })}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="p-4 text-center text-muted-foreground">
                                Nenhum cliente cadastrado ainda
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default AdminDashboard;
