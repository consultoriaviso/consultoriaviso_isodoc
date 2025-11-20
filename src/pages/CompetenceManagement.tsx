
import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { ProfilesList } from "@/components/competence/ProfilesList";
import { EmployeesList } from "@/components/competence/EmployeesList";
import { TrainingPlansList } from "@/components/competence/TrainingPlansList";
import { CompetenceStats } from "@/components/competence/CompetenceStats";
import { CompetenceCharts } from "@/components/competence/CompetenceCharts";
import { AwarenessTracker } from "@/components/competence/AwarenessTracker";
import { CertificationManager } from "@/components/competence/CertificationManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function CompetenceManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const navigate = useNavigate();

  return (
    <PageLayout
      title="Gestão de Competências"
      description="Gerencie as competências, treinamentos e qualificações da equipe para atender os requisitos da ISO 9001, 14001 e 45001"
      backUrl="/dashboard"
    >
      {/* Header with back button and search */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start mb-6">
        <Button variant="outline" size="sm" onClick={() => navigate("/dashboard")} className="flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar ao Dashboard
        </Button>
        
        <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="competent">Competente</SelectItem>
              <SelectItem value="partial">Parcial</SelectItem>
              <SelectItem value="notCompetent">Não Competente</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Charts and metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <CompetenceStats />
        <div className="lg:col-span-2">
          <CompetenceCharts />
        </div>
      </div>

      {/* Main content tabs */}
      <Tabs defaultValue="employees" className="w-full">
        <TabsList className="w-full md:w-auto mb-4">
          <TabsTrigger value="employees">Colaboradores</TabsTrigger>
          <TabsTrigger value="profiles">Perfis de Competência</TabsTrigger>
          <TabsTrigger value="training">Planos de Treinamento</TabsTrigger>
          <TabsTrigger value="awareness">Conscientização</TabsTrigger>
          <TabsTrigger value="certifications">Certificações</TabsTrigger>
        </TabsList>
        
        <TabsContent value="employees" className="space-y-6">
          <EmployeesList />
        </TabsContent>
        
        <TabsContent value="profiles" className="space-y-6">
          <ProfilesList />
        </TabsContent>
        
        <TabsContent value="training" className="space-y-6">
          <TrainingPlansList />
        </TabsContent>

        <TabsContent value="awareness" className="space-y-6">
          <AwarenessTracker />
        </TabsContent>

        <TabsContent value="certifications" className="space-y-6">
          <CertificationManager />
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
}
