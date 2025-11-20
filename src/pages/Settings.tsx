
import { PageLayout } from "@/components/layout/PageLayout";
import { CompanySettings } from "@/components/settings/CompanySettings";
import { DepartmentsSettings } from "@/components/settings/DepartmentsSettings";
import { BackupSettings } from "@/components/settings/BackupSettings";
import { useEffect, useState } from "react";
import { setupDatabase } from "@/utils/setupDatabase";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";
import { DataCleanupButton } from "@/components/admin/DataCleanupButton";
import { useNavigate } from "react-router-dom";

export function Settings() {
  const navigate = useNavigate();
  const [databaseInitialized, setDatabaseInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const { session } = useAuth();
  
  useEffect(() => {
    // Verificar se o usuário é master
    if (session && session.role !== 'master') {
      toast.error("Acesso negado. Apenas usuários master podem acessar esta página.");
      navigate("/", { replace: true });
    }
  }, [session, navigate]);

  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        setIsInitializing(true);
        const success = await setupDatabase();
        setDatabaseInitialized(success);
        if (success) {
          console.log("Banco de dados inicializado com sucesso");
        } else {
          toast.warning("Houve um problema na inicialização das tabelas. Algumas funcionalidades podem não estar disponíveis.");
        }
      } catch (error) {
        console.error("Erro ao inicializar banco de dados:", error);
        toast.error("Ocorreu um erro ao inicializar o banco de dados.");
      } finally {
        setIsInitializing(false);
      }
    };

    initializeDatabase();
  }, []);

  // Se não for master, nem renderiza o conteúdo
  if (session?.role !== 'master') {
    return null;
  }

  return (
    <PageLayout
      title="Configurações"
      description="Gerencie as configurações do seu Sistema de Gestão da Qualidade"
      backUrl="/dashboard"
    >
      <div className="flex justify-end mb-4">
        <DataCleanupButton />
      </div>

      {isInitializing ? (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Inicializando configurações...</p>
          </div>
        </div>
      ) : (
        <div className="space-y-8 mt-4">
          <CompanySettings />
          <DepartmentsSettings />
          <BackupSettings />
        </div>
      )}
    </PageLayout>
  );
}
