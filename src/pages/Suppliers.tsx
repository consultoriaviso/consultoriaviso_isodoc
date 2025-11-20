
import { useState } from "react";
import { Helmet } from "react-helmet";
import { useLocation, useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { SuppliersTable } from "@/components/suppliers/SuppliersTable";
import { SuppliersStats } from "@/components/suppliers/SuppliersStats";
import { SupplierDialog } from "@/components/suppliers/SupplierDialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SupplierEvaluationsList } from "@/components/suppliers/SupplierEvaluationsList";
import { SupplierPerformanceList } from "@/components/suppliers/SupplierPerformanceList";

export function Suppliers() {
  const location = useLocation();
  const navigate = useNavigate();
  const [openSupplierDialog, setOpenSupplierDialog] = useState(false);
  
  // Get the tab from URL or default to "suppliers"
  const getDefaultTab = () => {
    const hash = location.hash.replace('#', '');
    if (hash === 'evaluations' || hash === 'performance') {
      return hash;
    }
    return "suppliers";
  };
  
  const [selectedTab, setSelectedTab] = useState(getDefaultTab());

  // Update URL hash when tab changes
  const handleTabChange = (value: string) => {
    setSelectedTab(value);
    navigate(`/suppliers#${value}`);
  };

  return (
    <PageLayout
      title="Gestão de Fornecedores"
      description="Gerencie e avalie seus fornecedores"
      backUrl="/dashboard"
    >
      <Helmet>
        <title>Gestão de Fornecedores | IsoDoc</title>
      </Helmet>
      
      <div className="flex justify-end mb-6">
        <Button onClick={() => setOpenSupplierDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Fornecedor
        </Button>
      </div>

      <SuppliersStats />

      <Tabs
        defaultValue={selectedTab}
        className="mt-6"
        onValueChange={handleTabChange}
        value={selectedTab}
      >
        <TabsList className="mb-4">
          <TabsTrigger value="suppliers">Fornecedores</TabsTrigger>
          <TabsTrigger value="evaluations">Avaliações</TabsTrigger>
          <TabsTrigger value="performance">Desempenho</TabsTrigger>
        </TabsList>

        <TabsContent value="suppliers">
          <SuppliersTable />
        </TabsContent>

        <TabsContent value="evaluations">
          <SupplierEvaluationsList />
        </TabsContent>

        <TabsContent value="performance">
          <SupplierPerformanceList />
        </TabsContent>
      </Tabs>
      
      <SupplierDialog 
        open={openSupplierDialog} 
        onOpenChange={setOpenSupplierDialog}
      />
    </PageLayout>
  );
}

export default Suppliers;
