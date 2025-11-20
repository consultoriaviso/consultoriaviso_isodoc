
import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { SurveysList } from "@/components/customer-satisfaction/SurveysList";
import { SatisfactionDashboard } from "@/components/customer-satisfaction/SatisfactionDashboard";

export function CustomerSatisfaction() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <PageLayout title="Pesquisa de Satisfação" description="Avalie e acompanhe a satisfação de seus clientes" backUrl="/dashboard">
      <div className="mb-6">
        <div className="flex space-x-2 border-b">
          <button
            className={`px-4 py-2 ${activeTab === "dashboard" ? "border-b-2 border-primary font-medium" : "text-muted-foreground"}`}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={`px-4 py-2 ${activeTab === "surveys" ? "border-b-2 border-primary font-medium" : "text-muted-foreground"}`}
            onClick={() => setActiveTab("surveys")}
          >
            Pesquisas
          </button>
        </div>
      </div>

      {activeTab === "dashboard" ? (
        <SatisfactionDashboard />
      ) : (
        <SurveysList 
          searchTerm={searchTerm}
        />
      )}
    </PageLayout>
  );
}

export default CustomerSatisfaction;
