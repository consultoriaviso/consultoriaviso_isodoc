
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { ClientsNCWidget } from "@/components/non-conformity/ClientsNCWidget";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { DocumentsList } from "@/components/dashboard/DocumentsList";
import { NonConformityChart } from "@/components/dashboard/NonConformityChart";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { useAuth } from "@/providers/AuthProvider";

const Index = () => {
  const { session } = useAuth();
  const navigate = useNavigate();

  // Se o usuário for o admin SaaS, redirecionar para o painel /admin
  useEffect(() => {
    if (session?.email === "consultoriaviso@gmail.com") {
      navigate("/admin", { replace: true });
    }
  }, [session, navigate]);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Painel de Controle</h1>
          <p className="text-muted-foreground">
            Bem-vindo ao seu Sistema de Gestão da Qualidade
          </p>
        </div>
        <DashboardStats />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DocumentsList />
          <NonConformityChart />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ClientsNCWidget />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
