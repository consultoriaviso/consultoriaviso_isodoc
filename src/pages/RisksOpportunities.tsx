
import { PageLayout } from "@/components/layout/PageLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RisksOpportunitiesDashboard } from "@/components/risks-opportunities/RisksOpportunitiesDashboard";
import { RisksOpportunitiesList } from "@/components/risks-opportunities/RisksOpportunitiesList";
import { RisksOpportunitiesReports } from "@/components/risks-opportunities/RisksOpportunitiesReports";
import { LayoutDashboard, ListChecks, FileBarChart } from "lucide-react";

const RisksOpportunities = () => {
  return (
    <PageLayout
      title="Gestão de Riscos e Oportunidades"
      description="Gerencie riscos e oportunidades para seu sistema de gestão da qualidade"
      backUrl="/dashboard"
    >
      <Tabs defaultValue="dashboard" className="space-y-4">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4" />
            Painel
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <ListChecks className="h-4 w-4" />
            Registros
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileBarChart className="h-4 w-4" />
            Relatórios
          </TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="space-y-4">
          <RisksOpportunitiesDashboard />
        </TabsContent>
        <TabsContent value="list" className="space-y-4">
          <RisksOpportunitiesList />
        </TabsContent>
        <TabsContent value="reports" className="space-y-4">
          <RisksOpportunitiesReports />
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
};

export default RisksOpportunities;
