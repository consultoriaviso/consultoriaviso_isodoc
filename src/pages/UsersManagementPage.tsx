import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { UsersList } from "@/components/users/UsersList";
import { DatabaseSetup } from "@/components/setup/DatabaseSetup";
import { AlertCircle, Settings, Database } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User } from "@/types/auth";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function UsersManagementPage() {
  console.log("UsersManagementPage - Component rendered");
  const { session, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabaseConfigured = isSupabaseConfigured();
  
  useEffect(() => {
    console.log("UsersManagementPage - useEffect triggered", { 
      session, 
      authLoading,
      supabaseConfigured 
    });
    
    // Wait for auth to complete
    if (authLoading) {
      console.log("UsersManagementPage - Auth still loading");
      return;
    }
    
    // Check authentication first
    if (!session) {
      console.log("UsersManagementPage - No session");
      return;
    }
    
    // Check permissions
    if (session.role !== 'master' && session.role !== 'admin') {
      console.log("UsersManagementPage - Insufficient permissions, role:", session.role);
      toast.error("Você não tem permissão para acessar esta página");
      navigate("/dashboard", { replace: true });
      return;
    }
    
    // Check Supabase configuration
    if (!supabaseConfigured) {
      console.log("UsersManagementPage - Supabase not configured");
      setError("Supabase não está configurado. Conecte o Supabase através do botão verde no canto superior direito.");
      return;
    }
    
    fetchUsers();
  }, [session, authLoading, navigate, supabaseConfigured]);

  const fetchUsers = async () => {
    try {
      console.log("UsersManagementPage - Fetching users");
      setIsLoading(true);
      setError(null);

      const baseUrl = import.meta.env.VITE_SUPABASE_URL as string;
      const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
      const fnUrl = `${baseUrl?.replace(/\/$/, "")}/functions/v1/admin-get-users`;
      let data: any[] = [];
      try {
        const resp = await fetch(fnUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: anon,
            Authorization: `Bearer ${anon}`,
          },
          body: "{}",
        });
        if (!resp.ok) {
          const txt = await resp.text();
          throw new Error(txt || `HTTP ${resp.status}`);
        }
        const json = await resp.json();
        data = json?.users || [];
      } catch (e: any) {
        console.error("Error calling admin-get-users function:", e);
        setError(`Erro ao buscar usuários: ${e?.message || "falha na função"}`);
        return;
      }

      // Validate/convert each user's role properly
      const allowedRoles = [
        "master", "admin", "responsavel", "registrador", "revisor", "seguidor",
        "visualizador", "partner", "partner_staff", "manager", "user"
      ] as const;

      const formattedUsers: User[] = (data || []).map(user => {
        // Type the role as string first, then check if it's in allowed roles
        const roleFromDb = user.role as string;
        const safeRole: import("@/types/auth").UserRole = allowedRoles.includes(roleFromDb as any)
          ? roleFromDb as import("@/types/auth").UserRole
          : "visualizador";
        return {
          id: user.id,
          username: user.username || 'N/A',
          name: user.full_name || user.username || 'N/A',
          email: user.email || 'N/A',
          role: safeRole,
          active: user.active !== false,
          created_at: user.created_at,
          email_verified_at: user.email_verified_at || null,
          first_login_at: user.first_login_at || null,
          account_status: user.account_status || null,
          verified: !!user.email_verified_at
        };
      });

      console.log("UsersManagementPage - Formatted users:", formattedUsers);
      setUsers(formattedUsers);
    } catch (err: any) {
      console.error("Unexpected error fetching users:", err);
      setError("Não foi possível carregar a lista de usuários");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    if (!supabaseConfigured) {
      toast.error("Supabase não está configurado");
      return;
    }

    try {
      console.log(`UsersManagementPage - Changing user status ${userId} to ${!currentStatus}`);
      
      const { error } = await supabase
        .from("users_auth")
        .update({ active: !currentStatus, updated_at: new Date().toISOString() })
        .eq("id", userId);

      if (error) {
        toast.error(`Erro ao alterar status: ${error.message}`);
        return;
      }

      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.id === userId ? { ...user, active: !currentStatus } : user
        )
      );

      toast.success(`Usuário ${currentStatus ? "desativado" : "ativado"} com sucesso`);
    } catch (err: any) {
      console.error("Error changing user status:", err);
      toast.error("Erro ao alterar status do usuário");
    }
  };

  const handleConfigureSupabase = () => {
    toast.info("Clique no botão verde 'Supabase' no canto superior direito para configurar o backend");
  };

  console.log("UsersManagementPage - Before render", { 
    users: users.length, 
    isLoading, 
    error, 
    session: !!session,
    authLoading,
    supabaseConfigured 
  });

  // Show loading while auth is being checked
  if (authLoading) {
    return (
      <Layout>
        <div className="container mx-auto py-8">
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            <span className="ml-2">Verificando autenticação...</span>
          </div>
        </div>
      </Layout>
    );
  }

  // Show error message if not authenticated
  if (!session) {
    return (
      <Layout>
        <div className="container mx-auto py-8">
          <h1 className="text-3xl font-bold mb-8">Gerenciamento de Usuários</h1>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Acesso Negado</AlertTitle>
            <AlertDescription>
              Você precisa estar logado para acessar esta página.
            </AlertDescription>
          </Alert>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Gerenciamento de Usuários</h1>
          
          {!supabaseConfigured && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleConfigureSupabase}
              className="text-blue-600 border-blue-600 hover:bg-blue-50"
            >
              <Settings className="h-4 w-4 mr-2" />
              Configurar Backend
            </Button>
          )}
        </div>

        {/* Supabase Configuration Alert */}
        {!supabaseConfigured && (
          <Alert className="mb-6 border-red-500 bg-red-50">
            <Database className="h-4 w-4" />
            <AlertTitle className="text-red-800">Backend não configurado</AlertTitle>
            <AlertDescription className="text-red-700">
              O Supabase não está configurado. Para acessar esta funcionalidade, 
              conecte o backend clicando no botão verde "Supabase" 
              no canto superior direito da tela.
            </AlertDescription>
          </Alert>
        )}

        {/* Connection Status */}
        {supabaseConfigured && (
          <Card className="mb-6 border-green-500 bg-green-50">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2 text-green-800">
                <Database className="h-4 w-4" />
                <span className="text-sm font-medium">Backend conectado</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erro</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
            {supabaseConfigured && (
              <Button 
                onClick={fetchUsers}
                className="mt-4 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                size="sm"
              >
                Tentar Novamente
              </Button>
            )}
          </Alert>
        )}

        {/* Main Content */}
        {supabaseConfigured ? (
          <Tabs defaultValue="users" className="space-y-6">
            <TabsList>
              <TabsTrigger value="users">Usuários</TabsTrigger>
              <TabsTrigger value="setup">Configuração</TabsTrigger>
            </TabsList>
            
            <TabsContent value="users">
              {isLoading ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Carregando usuários...</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-center items-center h-40">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <UsersList
                  users={users}
                  onToggleUserStatus={handleToggleUserStatus}
                />
              )}
            </TabsContent>
            
            <TabsContent value="setup">
              <DatabaseSetup />
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-12">
            <Database className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Configure o Backend</h3>
            <p className="text-muted-foreground mb-4">
              Conecte o Supabase para começar a gerenciar usuários
            </p>
            <Button onClick={handleConfigureSupabase}>
              Configurar Supabase
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
