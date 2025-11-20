
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { AuditsOverview } from "@/components/audits/AuditsOverview";
import { AuditsTable } from "@/components/audits/AuditsTable";
import { AuditSchedule } from "@/components/audits/AuditSchedule";
import { AuditorsList } from "@/components/audits/AuditorsList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuditStatus } from "@/types/audit";
import { useAuth } from "@/providers/AuthProvider";

export function Audits() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Start with empty data - no mock data
  const audits = [];

  return (
    <Layout>
      <div className="container mx-auto py-8">
        <h1 className="text-2xl font-bold mb-4">Auditorias</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="list">Lista de Auditorias</TabsTrigger>
            <TabsTrigger value="schedule">Agendamento</TabsTrigger>
            <TabsTrigger value="auditors">Auditores</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <AuditsOverview />
          </TabsContent>
          <TabsContent value="list">
            <AuditsTable audits={audits} />
          </TabsContent>
          <TabsContent value="schedule">
            <AuditSchedule />
          </TabsContent>
          <TabsContent value="auditors">
            <AuditorsList />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

export default Audits;
