
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Settings, HelpCircle, Bell, LogOut } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useProfile } from "@/hooks/useProfile";
import { RoleBadge } from "./RoleBadge";
import { isTenantContext } from "@/hooks/useTenantContext";
import { SupportTickets } from "@/components/support/SupportTickets";

export function UserProfileMenu() {
  const navigate = useNavigate();
  const { logout, session } = useAuth();
  const { profile } = useProfile();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);
  
  // Prioritize session.role over profile.role to ensure correct display for master users
  const userRole = ((isTenantContext() || !!session?.client_id) ? 'user' : (session?.role || profile?.role || "visualizador"));
  const userName = profile?.name || session?.username || "Usuário";
  
  console.log("UserProfileMenu - Session role:", session?.role, "Profile role:", profile?.role);
  
  // Cria as iniciais do nome para o avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };
  
  const handleLogout = async () => {
    setLogoutDialogOpen(false);
    await logout();
  };

  const handleSupportClick = () => {
    setSupportDialogOpen(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="outline-none">
          <div className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer">
            <Avatar className="h-8 w-8 border border-gray-200">
              <AvatarFallback className="bg-primary text-white">
                {getInitials(userName)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col items-start">
              <span className="text-sm font-medium">{userName}</span>
              <RoleBadge role={userRole} />
            </div>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="flex flex-col">
              <span>Minha Conta</span>
              <span className="text-xs text-muted-foreground">{session?.email}</span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => navigate("/profile")}>
              <User className="mr-2 h-4 w-4" />
              <span>Perfil</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/profile-settings")}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Configurações</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Bell className="mr-2 h-4 w-4" />
              <span>Notificações</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSupportClick}>
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>Ajuda e Suporte</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-500" onClick={() => setLogoutDialogOpen(true)}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sair</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deseja realmente sair?</AlertDialogTitle>
            <AlertDialogDescription>
              Você será desconectado do sistema e precisará fazer login novamente para acessar suas informações.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} className="bg-red-500 hover:bg-red-600">
              Sair
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <SupportTickets 
        open={supportDialogOpen} 
        onOpenChange={setSupportDialogOpen} 
      />
    </>
  );
}
