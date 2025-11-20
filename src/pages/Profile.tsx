
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/layout/RoleBadge";

export const Profile = () => {
  const { profile, isLoading } = useProfile();
  const { session } = useAuth();
  
  const userName = profile?.name || session?.username || "Usuário";
  const userEmail = profile?.email || session?.email || "";
  const userRole = profile?.role || (session?.role as any) || "visualizador";

  // Cria as iniciais do nome para o avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-secondary p-6">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-2xl font-bold mb-6">Meu Perfil</h1>
              
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Informações Pessoais</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <Avatar className="h-24 w-24 border border-gray-200">
                      <AvatarFallback className="bg-primary text-white text-xl">
                        {getInitials(userName)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Nome</p>
                        <p className="text-lg font-medium">{userName}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="text-lg">{userEmail}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm text-muted-foreground">Função</p>
                        <div className="mt-1">
                          <RoleBadge role={userRole} />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Permissões</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Suas permissões são gerenciadas pelo administrador do sistema.
                    Entre em contato com o administrador caso precise de ajustes.
                  </p>
                  
                  <div className="p-4 bg-gray-50 rounded-md">
                    <p className="font-medium">Nível de Acesso:</p>
                    <div className="mt-2">
                      <RoleBadge role={userRole} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};
