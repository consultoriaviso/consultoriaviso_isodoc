import { useNavigate } from "react-router-dom";
import { 
  AlertTriangle, Wrench, FileText, BarChart2, ShieldAlert, 
  Users, ClipboardList, LogOut, Settings, Ruler, GraduationCap, 
  Truck, Briefcase, Target, MessageSquare, RefreshCw, GitBranch, 
  UserCheck, ClipboardCheck, LayoutDashboard, Package, HardDrive, 
  MonitorPlay, BarChart, UsersRound, Workflow, Lock, UserCog, Shield
} from "lucide-react";
import { SidebarItem } from "./SidebarItem";
import { SidebarCategory } from "./SidebarCategory";
import { useAuth } from "@/providers/AuthProvider";
import { AdminSidebarNavigation } from "./AdminSidebarNavigation";
import { PartnerSidebarNavigation } from "../partners/PartnerSidebarNavigation";
import { isTenantContext } from "@/hooks/useTenantContext";

interface SidebarNavigationProps {
  isCollapsed: boolean;
}

export function SidebarNavigation({ isCollapsed }: SidebarNavigationProps) {
  const navigate = useNavigate();
  const { logout, session } = useAuth();
  const isMaster = session?.role === 'master';
  const isSaasAdmin = session?.email === "consultoriaviso@gmail.com";
  const isClientSession = !!session?.client_id;
  const isPartner = session?.role === 'partner' && !isTenantContext() && !isClientSession;

  const handleSignOut = async () => {
    console.log("Sign out button clicked");
    try {
      await logout();
      console.log("Logout function completed");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  // If user is SaaS admin, redirect to admin dashboard
  if (isSaasAdmin) {
    return (
      <div className="space-y-2">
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

  // If user is a partner, show partner navigation
  if (isPartner) {
    return <PartnerSidebarNavigation isCollapsed={isCollapsed} />;
  }

  // Função para verificar se o usuário tem acesso a um módulo
  const hasAccess = (moduleKey: string): boolean => {
    // Se for master, tem acesso a tudo
    if (isMaster) return true;
    
    // Se não tiver sessão ou não tiver permissões, não tem acesso
    if (!session || !session.permissions) return false;
    
    // Verifica se tem permissão para o módulo
    const permission = session.permissions[moduleKey];
    return !!permission && permission.access !== 'none';
  };

  return (
    <div className="space-y-2">
      {/* Contexto Planejamento */}
      {(hasAccess('analiseswot') || hasAccess('riscos') || hasAccess('indicadores') || hasAccess('gestaoalteracoes')) && (
        <SidebarCategory 
          icon={LayoutDashboard} 
          label="Contexto Planejamento" 
          isCollapsed={isCollapsed}
        >
          {hasAccess('analiseswot') && (
            <SidebarItem
              icon={Target}
              label="Análise SWOT"
              onClick={() => navigate("/swot-analysis")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('riscos') && (
            <SidebarItem
              icon={ShieldAlert}
              label="Riscos/Oportunidade"
              onClick={() => navigate("/risks-opportunities")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('indicadores') && (
            <SidebarItem
              icon={BarChart2}
              label="Indicadores"
              onClick={() => navigate("/indicators")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('gestaoalteracoes') && (
            <SidebarItem
              icon={RefreshCw}
              label="Gestão de Mudanças"
              onClick={() => navigate("/change-management")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
        </SidebarCategory>
      )}

      {/* Recursos e Apoio */}
      {(hasAccess('competencias') || hasAccess('calibracao') || hasAccess('manutencao') || 
        hasAccess('fornecedores') || hasAccess('documentos')) && (
        <SidebarCategory 
          icon={HardDrive} 
          label="Recursos e Apoio" 
          isCollapsed={isCollapsed}
        >
          {hasAccess('competencias') && (
            <SidebarItem
              icon={GraduationCap}
              label="Competência"
              onClick={() => navigate("/competence")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('calibracao') && (
            <SidebarItem
              icon={Ruler}
              label="Calibração"
              onClick={() => navigate("/calibration")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('manutencao') && (
            <SidebarItem
              icon={Wrench}
              label="Manutenção"
              onClick={() => navigate("/maintenance")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('fornecedores') && (
            <SidebarItem
              icon={Truck}
              label="Fornecedores"
              onClick={() => navigate("/suppliers")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('documentos') && (
            <SidebarItem
              icon={FileText}
              label="Documentos"
              onClick={() => navigate("/documents")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
        </SidebarCategory>
      )}

      {/* Operações */}
      {(hasAccess('processosoperacionais') || hasAccess('requisitosclientes') || hasAccess('liberacaoprodutos')) && (
        <SidebarCategory 
          icon={Workflow} 
          label="Operações" 
          isCollapsed={isCollapsed}
        >
          {hasAccess('processosoperacionais') && (
            <SidebarItem
              icon={GitBranch}
              label="Processos Operacionais"
              onClick={() => navigate("/operational-processes")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          <SidebarItem
            icon={Users}
            label="Clientes"
            onClick={() => navigate("/company-clients")}
            isCollapsed={isCollapsed}
            isChild={true}
          />
          {hasAccess('requisitosclientes') && (
            <SidebarItem
              icon={UserCheck}
              label="Requisitos de Cliente"
              onClick={() => navigate("/customer-requirements")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('liberacaoprodutos') && (
            <SidebarItem
              icon={ClipboardCheck}
              label="Liberação de Produtos"
              onClick={() => navigate("/product-release")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
        </SidebarCategory>
      )}

      {/* Desempenho Melhoria */}
      {(hasAccess('satisfacaoclientes') || hasAccess('auditorias') || hasAccess('revisaodirecao') || 
        hasAccess('naoconformidades')) && (
        <SidebarCategory 
          icon={BarChart} 
          label="Desempenho Melhoria" 
          isCollapsed={isCollapsed}
        >
          {hasAccess('satisfacaoclientes') && (
            <SidebarItem
              icon={MessageSquare}
              label="Pesquisa Satisfação"
              onClick={() => navigate("/customer-satisfaction")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('auditorias') && (
            <SidebarItem
              icon={ClipboardList}
              label="Auditorias"
              onClick={() => navigate("/audits")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('revisaodirecao') && (
            <SidebarItem
              icon={Briefcase}
              label="Análise pela Direção"
              onClick={() => navigate("/management-review")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
          {hasAccess('naoconformidades') && (
            <SidebarItem
              icon={AlertTriangle}
              label="Não Conformidades"
              onClick={() => navigate("/non-conformities")}
              isCollapsed={isCollapsed}
              isChild={true}
            />
          )}
        </SidebarCategory>
      )}

      {/* Administração - Só aparece para master */}
      {isMaster && (
        <SidebarCategory 
          icon={UsersRound} 
          label="Administração" 
          isCollapsed={isCollapsed}
        >
          <SidebarItem
            icon={Users}
            label="Usuários e Permissões"
            onClick={() => navigate("/users")}
            isCollapsed={isCollapsed}
            isChild={true}
          />
          <SidebarItem
            icon={Settings}
            label="Configurações"
            onClick={() => navigate("/settings")}
            isCollapsed={isCollapsed}
            isChild={true}
          />
        </SidebarCategory>
      )}

      {/* Sair */}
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
