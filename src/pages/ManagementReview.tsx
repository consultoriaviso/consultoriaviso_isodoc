import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ManagementReviewDashboard } from "@/components/management-review/ManagementReviewDashboard";
import { ReviewsList } from "@/components/management-review/ReviewsList";
import { NewReviewForm } from "@/components/management-review/NewReviewForm";
import { ReviewDetails } from "@/components/management-review/ReviewDetails";
import { ScheduleSettings } from "@/components/management-review/ScheduleSettings";
import { AlertsSettings } from "@/components/management-review/AlertsSettings";
import { TemplatesSettings } from "@/components/management-review/TemplatesSettings";
import { IntegrationsSettings } from "@/components/management-review/IntegrationsSettings";
import { useManagementReview } from "@/hooks/useManagementReview";
import { DashboardStats, SystemStatus } from "@/types/management-review";

type ViewMode = 'main' | 'newReview' | 'reviewDetails' | 'scheduleSettings' | 'alertsSettings' | 'templatesSettings' | 'integrationsSettings';

const ManagementReview = () => {
  const { reviews, isLoading, createReview } = useManagementReview();
  const [viewMode, setViewMode] = useState<ViewMode>('main');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);

  if (viewMode === 'newReview') {
    return (
      <NewReviewForm
        onSubmit={async (reviewData) => {
          await createReview(reviewData);
          setViewMode('main');
        }}
        onCancel={() => setViewMode('main')}
        isLoading={isLoading}
      />
    );
  }

  const stats: DashboardStats = {
    totalReviewsThisYear: reviews.filter(r => r.date.getFullYear() === new Date().getFullYear()).length,
    pendingActions: reviews.flatMap(r => r.actions).filter(a => a.status !== "Completed").length,
    onTimeCompletionPercentage: 85,
    avgResolutionTimeDays: 15
  };

  const systemStatus: SystemStatus = "Green";
  const lastReviewDate = reviews.length > 0 ? reviews[0].date : undefined;

  const handleOpenReview = (reviewId: string) => {
    setSelectedReviewId(reviewId);
    setViewMode('reviewDetails');
  };

  const handleBackToMain = () => {
    setViewMode('main');
    setSelectedReviewId(null);
  };

  const handleEditReview = () => {
    // TODO: Implement edit functionality
    console.log('Edit review functionality to be implemented');
  };

  const scheduledReviews = reviews.filter(r => r.status === "Planned");
  const completedReviews = reviews.filter(r => r.status === "Completed");

  if (viewMode === 'reviewDetails' && selectedReviewId) {
    const selectedReview = reviews.find(r => r.id === selectedReviewId);
    if (selectedReview) {
      return (
        <ReviewDetails
          review={selectedReview}
          onBack={handleBackToMain}
          onEdit={handleEditReview}
        />
      );
    }
  }

  if (viewMode === 'scheduleSettings') {
    return <ScheduleSettings onBack={handleBackToMain} />;
  }

  if (viewMode === 'alertsSettings') {
    return <AlertsSettings onBack={handleBackToMain} />;
  }

  if (viewMode === 'templatesSettings') {
    return <TemplatesSettings onBack={handleBackToMain} />;
  }

  if (viewMode === 'integrationsSettings') {
    return <IntegrationsSettings onBack={handleBackToMain} />;
  }

  return (
    <PageLayout
      title="Análise Crítica pela Direção"
      description="Gerencie as análises críticas periódicas do sistema de gestão conforme ISO 9001:2015"
      backUrl="/dashboard"
    >
      <Tabs defaultValue="dashboard" className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="scheduled">Programadas</TabsTrigger>
            <TabsTrigger value="completed">Concluídas</TabsTrigger>
            <TabsTrigger value="settings">Configurações</TabsTrigger>
          </TabsList>
          <Button onClick={() => setViewMode('newReview')}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Análise Crítica
          </Button>
        </div>

        <TabsContent value="dashboard" className="space-y-4">
          <ManagementReviewDashboard
            stats={stats}
            lastReviewDate={lastReviewDate}
            systemStatus={systemStatus}
          />
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-4">
          <div className="bg-white rounded-lg border p-6">
            <ReviewsList
              reviews={scheduledReviews}
              onOpenReview={handleOpenReview}
            />
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <div className="bg-white rounded-lg border p-6">
            <ReviewsList
              reviews={completedReviews}
              onOpenReview={handleOpenReview}
            />
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-medium mb-4">Configurações da Análise Crítica</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Frequência das Análises</h4>
                  <p className="text-sm text-muted-foreground">
                    Configure a periodicidade das análises críticas conforme ISO 9001:2015
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-2"
                    onClick={() => setViewMode('scheduleSettings')}
                  >
                    Configurar Cronograma
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Notificações</h4>
                  <p className="text-sm text-muted-foreground">
                    Configure alertas para prazos de ações e próximas análises
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-2"
                    onClick={() => setViewMode('alertsSettings')}
                  >
                    Configurar Alertas
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Relatórios</h4>
                  <p className="text-sm text-muted-foreground">
                    Personalize os modelos de relatório da análise crítica
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-2"
                    onClick={() => setViewMode('templatesSettings')}
                  >
                    Editar Modelos
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Integração</h4>
                  <p className="text-sm text-muted-foreground">
                    Configure integrações com outros módulos do sistema
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-2"
                    onClick={() => setViewMode('integrationsSettings')}
                  >
                    Configurar Integrações
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
};

export default ManagementReview;
