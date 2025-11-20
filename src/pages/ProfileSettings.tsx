
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";

export function ProfileSettings() {
  const { profile, isLoading } = useProfile();
  const { session } = useAuth();
  
  const userName = profile?.name || session?.username || "Usuário";
  const userEmail = profile?.email || session?.email || "";
  const [displayName, setDisplayName] = useState(userName);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Cria as iniciais do nome para o avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const handleSaveProfile = () => {
    // Aqui seria implementada a lógica para salvar as alterações no perfil
    toast.success("Perfil atualizado com sucesso!");
  };

  const handleChangePassword = () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Preencha ambos os campos de senha");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    // Aqui seria implementada a lógica para mudar a senha
    toast.success("Senha alterada com sucesso!");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-secondary p-6">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-2xl font-bold mb-6">Configurações de Perfil</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>Informações Pessoais</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-col items-center gap-4 mb-4">
                      <Avatar className="h-24 w-24 border border-gray-200">
                        <AvatarFallback className="bg-primary text-white text-xl">
                          {getInitials(userName)}
                        </AvatarFallback>
                      </Avatar>
                      <Button variant="outline">Alterar Foto</Button>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="displayName">Nome de Exibição</Label>
                      <Input 
                        id="displayName" 
                        value={displayName} 
                        onChange={(e) => setDisplayName(e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" value={userEmail} disabled />
                    </div>
                    
                    <Button onClick={handleSaveProfile} className="w-full">
                      Salvar Alterações
                    </Button>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Alterar Senha</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">Nova Senha</Label>
                      <Input 
                        id="newPassword" 
                        type="password" 
                        value={newPassword} 
                        onChange={(e) => setNewPassword(e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                      <Input 
                        id="confirmPassword" 
                        type="password" 
                        value={confirmPassword} 
                        onChange={(e) => setConfirmPassword(e.target.value)} 
                      />
                    </div>
                    
                    <Button 
                      onClick={handleChangePassword} 
                      className="w-full"
                      variant="secondary"
                    >
                      Alterar Senha
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}
