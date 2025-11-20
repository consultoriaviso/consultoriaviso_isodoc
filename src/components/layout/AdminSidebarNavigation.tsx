
import { useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, Users, CreditCard, Settings, Package, 
  Mail, LifeBuoy, LogOut, LineChart, BadgeDollarSign,
  CalendarClock, FileText, BadgePercent, Handshake, PiggyBank, Clock
} from "lucide-react";
import { SidebarItem } from "./SidebarItem";
import { SidebarCategory } from "./SidebarCategory";
import { useAuth } from "@/providers/AuthProvider";

interface AdminSidebarNavigationProps {
  isCollapsed: boolean;
}

export function AdminSidebarNavigation({ isCollapsed }: AdminSidebarNavigationProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleSignOut = async () => {
    try {
      await logout();
      navigate("/auth");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <div className="space-y-2">
      <SidebarItem
        icon={LayoutDashboard}
        label="Dashboard"
        onClick={() => navigate("/admin")}
        isCollapsed={isCollapsed}
      />

      <SidebarCategory 
        icon={Users} 
        label="Clientes" 
        isCollapsed={isCollapsed}
      >
        <SidebarItem
          icon={Users}
          label="Lista de Clientes"
          onClick={() => navigate("/admin/clients")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
        <SidebarItem
          icon={Package}
          label="Novo Cliente"
          onClick={() => navigate("/admin/clients/new")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
      </SidebarCategory>

      <SidebarCategory 
        icon={Handshake} 
        label="Parceiros" 
        isCollapsed={isCollapsed}
      >
        <SidebarItem
          icon={Users}
          label="Gerenciar Parceiros"
          onClick={() => navigate("/admin/partners")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
        <SidebarItem
          icon={PiggyBank}
          label="Comissões"
          onClick={() => navigate("/admin/partner-commissions")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
      </SidebarCategory>

      <SidebarCategory 
        icon={BadgeDollarSign} 
        label="Planos e Assinaturas" 
        isCollapsed={isCollapsed}
      >
        <SidebarItem
          icon={Package}
          label="Planos"
          onClick={() => navigate("/admin/plans")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
        <SidebarItem
          icon={BadgePercent}
          label="Cupons"
          onClick={() => navigate("/admin/coupons")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
        <SidebarItem
          icon={CalendarClock}
          label="Períodos de Teste"
          onClick={() => navigate("/admin/trial-periods")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
      </SidebarCategory>

      <SidebarCategory 
        icon={CreditCard} 
        label="Financeiro" 
        isCollapsed={isCollapsed}
      >
        <SidebarItem
          icon={LineChart}
          label="Faturamento"
          onClick={() => navigate("/admin/billing")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
        <SidebarItem
          icon={CreditCard}
          label="Pagamentos"
          onClick={() => navigate("/admin/payments")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
        <SidebarItem
          icon={FileText}
          label="Relatórios"
          onClick={() => navigate("/admin/reports")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
      </SidebarCategory>

      <SidebarCategory 
        icon={Mail} 
        label="Comunicação" 
        isCollapsed={isCollapsed}
      >
        <SidebarItem
          icon={Mail}
          label="Emails Automáticos"
          onClick={() => navigate("/admin/email-templates")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
        <SidebarItem
          icon={LifeBuoy}
          label="Helpdesk"
          onClick={() => navigate("/admin/helpdesk")}
          isCollapsed={isCollapsed}
          isChild={true}
        />
      </SidebarCategory>

      <SidebarItem
        icon={Settings}
        label="Configurações"
        onClick={() => navigate("/admin/settings")}
        isCollapsed={isCollapsed}
      />

      <SidebarItem
        icon={Clock}
        label="Agendamentos"
        onClick={() => navigate("/admin/schedules")}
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
