
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PartnerClients } from "@/components/partners/PartnerClients";
import { PartnerCommissions } from "@/components/partners/PartnerCommissions";
import { PartnerSidebarNavigation } from "@/components/partners/PartnerSidebarNavigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";
import { SidebarProvider, useSidebar } from "@/providers/SidebarProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/layout/Navbar";

export function PartnerDashboard() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabParam || "clients");
  
  useEffect(() => {
    // Verificar se o usuário é um parceiro
    if (session && (session.role !== 'partner' || !!session.client_id)) {
      toast.error("Acesso negado. Apenas parceiros podem acessar esta página.");
      navigate("/", { replace: true });
    }
    
    // Atualizar a tab ativa baseada no parâmetro da URL
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [session, navigate, tabParam]);

  // Se não for um parceiro, não renderiza o conteúdo
  if (session?.role !== 'partner') {
    return null;
  }

  const partnerId = session?.partner_id || session?.user_id;

  const CustomLayout = () => {
    const { isCollapsed } = useSidebar();
    
    return (
      <div className="flex h-screen overflow-hidden">
        <div
          className={cn(
            "relative pb-12 border-r transition-all duration-300",
            isCollapsed ? "w-[60px]" : "w-[240px]"
          )}
        >
          <PartnerSidebarNavigation isCollapsed={isCollapsed} />
        </div>
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-y-auto bg-background px-6 py-8">
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-bold">Painel do Parceiro</h1>
                <p className="text-muted-foreground">
                  Gerencie seus clientes e comissões
                </p>
              </div>
              
              <Tabs value={activeTab} onValueChange={(value) => {
                setActiveTab(value);
                navigate(`/partner/dashboard?tab=${value}`);
              }}>
                <TabsList className="mb-8">
                  <TabsTrigger value="clients">Meus Clientes</TabsTrigger>
                  <TabsTrigger value="commissions">Minhas Comissões</TabsTrigger>
                </TabsList>
                
                <TabsContent value="clients">
                  <PartnerClients partnerId={partnerId} />
                </TabsContent>
                
                <TabsContent value="commissions">
                  <PartnerCommissions partnerId={partnerId} />
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
    );
  };

  return (
    <SidebarProvider>
      <TooltipProvider>
        <CustomLayout />
      </TooltipProvider>
    </SidebarProvider>
  );
}
