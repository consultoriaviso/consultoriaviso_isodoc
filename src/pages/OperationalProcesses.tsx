
import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OperationalProcessesDashboard } from "@/components/operational-processes/OperationalProcessesDashboard";
import { ProcessesList } from "@/components/operational-processes/ProcessesList";
import { ExecutionsList } from "@/components/operational-processes/ExecutionsList";
import { ProcessesReports } from "@/components/operational-processes/ProcessesReports";
import { useNavigate } from "react-router-dom";

export const OperationalProcesses = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const navigate = useNavigate();
  
  const handleViewProcess = (id: string) => {
    navigate(`/operational-processes/${id}`);
  };

  const handleEditProcess = (id: string) => {
    navigate(`/operational-processes/edit/${id}`);
  };

  const handleStartExecution = (id: string) => {
    navigate(`/operational-processes/execute/${id}`);
  };
  
  return (
    <PageLayout
      title="Gestão de Processos Operacionais"
      description="Gerencie e execute os processos operacionais da organização"
      backUrl="/dashboard"
    >
      <Tabs 
        defaultValue="dashboard" 
        value={activeTab} 
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="w-full sm:w-auto flex flex-wrap justify-start">
          <TabsTrigger value="dashboard">Painel</TabsTrigger>
          <TabsTrigger value="processes">Processos</TabsTrigger>
          <TabsTrigger value="executions">Execuções</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
        </TabsList>
        
        <TabsContent value="dashboard" className="space-y-4">
          <OperationalProcessesDashboard />
        </TabsContent>
        
        <TabsContent value="processes" className="space-y-4">
          <ProcessesList 
            onView={handleViewProcess}
            onEdit={handleEditProcess}
            onStartExecution={handleStartExecution}
          />
        </TabsContent>
        
        <TabsContent value="executions" className="space-y-4">
          <ExecutionsList />
        </TabsContent>
        
        <TabsContent value="reports" className="space-y-4">
          <ProcessesReports />
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
};

export default OperationalProcesses;
