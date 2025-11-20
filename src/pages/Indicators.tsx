
import { PageLayout } from "@/components/layout/PageLayout";
import { IndicatorsDashboard } from "@/components/indicators/IndicatorsDashboard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IndicatorsList } from "@/components/indicators/IndicatorsList";
import { IndicatorsReports } from "@/components/indicators/IndicatorsReports";
import { IndicatorMeasurements } from "@/components/indicators/IndicatorMeasurements";
import { PlusCircle, BarChart3, ListChecks, FileSpreadsheet, Ruler, TreePine, Shield, Award } from "lucide-react";
import { useState } from "react";
import { IndicatorDialog } from "@/components/indicators/IndicatorDialog";
import { IndicatorViewDialog } from "@/components/indicators/IndicatorViewDialog";
import { Indicator } from "@/types/indicator";

export default function Indicators() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedIndicator, setSelectedIndicator] = useState<Indicator | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  const handleOpenDialog = (indicator?: Indicator) => {
    setSelectedIndicator(indicator || null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedIndicator(null);
  };

  const handleViewIndicator = (indicator: Indicator) => {
    setSelectedIndicator(indicator);
    setViewDialogOpen(true);
  };

  const handleCloseViewDialog = () => {
    setViewDialogOpen(false);
    setSelectedIndicator(null);
  };

  return (
    <PageLayout
      title="Indicadores Multi-Normas"
      description="Monitore e analise os indicadores de desempenho para ISO 9001, ISO 14001 e ISO 45001"
      backUrl="/dashboard"
    >
      <Tabs 
        defaultValue="dashboard" 
        className="space-y-4"
        value={activeTab}
        onValueChange={handleTabChange}
      >
        <div className="flex items-center justify-between">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="dashboard" className="flex items-center gap-1">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="iso9001" className="flex items-center gap-1">
              <Award className="h-4 w-4" />
              ISO 9001
            </TabsTrigger>
            <TabsTrigger value="iso14001" className="flex items-center gap-1">
              <TreePine className="h-4 w-4" />
              ISO 14001
            </TabsTrigger>
            <TabsTrigger value="iso45001" className="flex items-center gap-1">
              <Shield className="h-4 w-4" />
              ISO 45001
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-1">
              <ListChecks className="h-4 w-4" />
              Indicadores
            </TabsTrigger>
            <TabsTrigger value="measurements" className="flex items-center gap-1">
              <Ruler className="h-4 w-4" />
              Medições
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-1">
              <FileSpreadsheet className="h-4 w-4" />
              Relatórios
            </TabsTrigger>
          </TabsList>
          
          <Button onClick={() => handleOpenDialog()} className="flex items-center gap-1">
            <PlusCircle className="h-4 w-4" />
            {activeTab === "measurements" ? "Nova Medição" : "Novo Indicador"}
          </Button>
        </div>

        <TabsContent value="dashboard" className="space-y-4">
          <IndicatorsDashboard onViewIndicator={handleViewIndicator} />
        </TabsContent>
        
        <TabsContent value="iso9001" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-blue-800">Indicadores de Qualidade - ISO 9001</h3>
            <p className="text-sm text-muted-foreground">
              Foco na satisfação do cliente, conformidade do produto e eficácia dos processos
            </p>
          </div>
          <IndicatorsList onOpenDialog={handleOpenDialog} />
        </TabsContent>
        
        <TabsContent value="iso14001" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-green-800">Indicadores Ambientais - ISO 14001</h3>
            <p className="text-sm text-muted-foreground">
              Monitoramento de aspectos ambientais, consumo de recursos e conformidade legal
            </p>
          </div>
          <IndicatorsList onOpenDialog={handleOpenDialog} />
        </TabsContent>
        
        <TabsContent value="iso45001" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-orange-800">Indicadores de SSO - ISO 45001</h3>
            <p className="text-sm text-muted-foreground">
              Segurança e saúde ocupacional, prevenção de acidentes e conformidade SSO
            </p>
          </div>
          <IndicatorsList onOpenDialog={handleOpenDialog} />
        </TabsContent>
        
        <TabsContent value="list" className="space-y-4">
          <IndicatorsList onOpenDialog={handleOpenDialog} />
        </TabsContent>
        
        <TabsContent value="measurements" className="space-y-4">
          <IndicatorMeasurements />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <IndicatorsReports />
        </TabsContent>
      </Tabs>

      <IndicatorDialog 
        open={dialogOpen} 
        onClose={handleCloseDialog} 
        indicator={selectedIndicator} 
      />

      <IndicatorViewDialog 
        open={viewDialogOpen} 
        onClose={handleCloseViewDialog} 
        indicator={selectedIndicator} 
      />
    </PageLayout>
  );
}
