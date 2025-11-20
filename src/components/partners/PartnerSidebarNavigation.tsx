
import { useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, DollarSign, 
  LogOut, Settings, Handshake
} from "lucide-react";
import { SidebarItem } from "../layout/SidebarItem";
import { useAuth } from "@/providers/AuthProvider";

interface PartnerSidebarNavigationProps {
  isCollapsed: boolean;
}

export function PartnerSidebarNavigation({ isCollapsed }: PartnerSidebarNavigationProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleSignOut = async () => {
    try {
      await logout();
      navigate("/auth");
    } catch (error) {
      console.error("Erro durante logout:", error);
    }
  };

  return (
    <div className="space-y-2">
      <SidebarItem
        icon={LayoutDashboard}
        label="Painel Principal"
        onClick={() => navigate("/partner/dashboard")}
        isCollapsed={isCollapsed}
      />

      <SidebarItem
        icon={Users}
        label="Meus Clientes"
        onClick={() => navigate("/partner/dashboard?tab=clients")}
        isCollapsed={isCollapsed}
      />
      
      <SidebarItem
        icon={DollarSign}
        label="Minhas Comissões"
        onClick={() => navigate("/partner/dashboard?tab=commissions")}
        isCollapsed={isCollapsed}
      />
      
      <SidebarItem
        icon={Handshake}
        label="Novo Cliente"
        onClick={() => navigate("/partner/new-client")}
        isCollapsed={isCollapsed}
      />

      <SidebarItem
        icon={Settings}
        label="Meu Perfil"
        onClick={() => navigate("/partner/profile")}
        isCollapsed={isCollapsed}
      />

      <SidebarItem
        icon={LogOut}
        label="Sair"
        onClick={handleSignOut}
        isCollapsed={isCollapsed}
        className="text-red-500 hover:text-red-500 hover:bg-red-50 mt-4"
      />
    </div>
  );
}
