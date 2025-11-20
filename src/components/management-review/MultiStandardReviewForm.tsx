import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save } from "lucide-react";
import { StandardSelector } from "./StandardSelector";
import { BasicInfoForm } from "./forms/BasicInfoForm";
import { EnvironmentalForm } from "./forms/EnvironmentalForm";
import { SSOForm } from "./forms/SSOForm";
import { IntegrationConfigForm } from "./forms/IntegrationConfigForm";
import { ISOStandard, SystemType, MultiStandardManagementReview, IntegrationConfig } from "@/types/multi-standard-management-review";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";

interface MultiStandardReviewFormProps {
  onSubmit: (review: Omit<MultiStandardManagementReview, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function MultiStandardReviewForm({ onSubmit, onCancel, isLoading }: MultiStandardReviewFormProps) {
  const [selectedStandards, setSelectedStandards] = useState<ISOStandard[]>(['ISO_9001']);
  const [systemType, setSystemType] = useState<SystemType>('specific');
  const [integrationConfigs, setIntegrationConfigs] = useState<IntegrationConfig[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  const form = useForm<Partial<MultiStandardManagementReview>>({
    defaultValues: {
      date: new Date(),
      applicableStandards: ['ISO_9001'],
      systemType: 'specific',
      integrationSettings: {},
      integrationConfigs: [],
      integrationData: [],
      contextByStandard: {},
      participants: [],
      previousActionsStatus: { text: '', attachments: [], aiSummary: '' },
      context: { internalIssues: '', externalIssues: '', attachments: [], aiSummary: '' },
      customerFeedback: { score: 0, comments: '', aiSentiment: '' },
      processPerformance: [],
      productConformity: { score: 0, comments: '' },
      nonConformities: [],
      monitoringResults: { data: 0, chart: null },
      auditResults: [],
      supplierPerformance: [],
      resourceAdequacy: { text: '', rating: 'Adequate', calibrationStatus: '' },
      riskActionsEffectiveness: [],
      qualityPolicyReview: '',
      qualityObjectivesReview: '',
      improvementOpportunities: [],
      decisions: '',
      actions: [],
      signatures: [],
      status: 'Planned'
    }
  });

  const steps = [
    { id: 'standards', label: 'Normas e Sistema' },
    { id: 'basic', label: 'Informações Básicas' },
    { id: 'context', label: 'Contexto por Norma' },
    { id: 'integration', label: 'Configurações de Integração' },
    { id: 'review', label: 'Revisão e Decisões' }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = (data: Partial<MultiStandardManagementReview>) => {
    const reviewData: Omit<MultiStandardManagementReview, 'id' | 'createdAt' | 'updatedAt'> = {
      ...data,
      applicableStandards: selectedStandards,
      systemType,
      integrationConfigs,
      // ... keep existing default values
    } as Omit<MultiStandardManagementReview, 'id' | 'createdAt' | 'updatedAt'>;

    onSubmit(reviewData);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-6 px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onCancel} className="p-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Nova Análise Crítica Multi-Norma</h1>
              <div className="flex items-center space-x-2 mt-1">
                {selectedStandards.map(standard => (
                  <Badge key={standard} variant="secondary">
                    {standard.replace('_', ' ')}
                  </Badge>
                ))}
                <Badge variant="outline">{systemType === 'integrated' ? 'Integrado' : 'Específico'}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Navegação lateral */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Progresso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {steps.map((step, index) => (
                    <div
                      key={step.id}
                      className={`p-2 rounded text-sm cursor-pointer transition-colors ${
                        index === currentStep
                          ? 'bg-primary text-primary-foreground'
                          : index < currentStep
                          ? 'bg-green-100 text-green-800'
                          : 'text-muted-foreground hover:bg-gray-100'
                      }`}
                      onClick={() => setCurrentStep(index)}
                    >
                      {step.label}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Conteúdo principal */}
          <div className="lg:col-span-3">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{steps[currentStep].label}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {currentStep === 0 && (
                      <StandardSelector
                        selectedStandards={selectedStandards}
                        systemType={systemType}
                        onStandardsChange={(standards) => {
                          setSelectedStandards(standards);
                          form.setValue("applicableStandards", standards);
                        }}
                        onSystemTypeChange={(type) => {
                          setSystemType(type);
                          form.setValue("systemType", type);
                        }}
                      />
                    )}

                    {currentStep === 1 && (
                      <BasicInfoForm control={form.control} isReadOnly={false} />
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-6">
                        {selectedStandards.includes('ISO_14001') && (
                          <EnvironmentalForm control={form.control} isReadOnly={false} />
                        )}
                        
                        {selectedStandards.includes('ISO_45001') && (
                          <SSOForm control={form.control} isReadOnly={false} />
                        )}
                        
                        {!selectedStandards.includes('ISO_14001') && !selectedStandards.includes('ISO_45001') && (
                          <div className="text-center py-8 text-muted-foreground">
                            <p>Nenhum contexto específico adicional necessário para ISO 9001</p>
                          </div>
                        )}
                      </div>
                    )}

                    {currentStep === 3 && (
                      <IntegrationConfigForm
                        selectedStandards={selectedStandards}
                        configs={integrationConfigs}
                        onConfigsChange={setIntegrationConfigs}
                        isReadOnly={false}
                      />
                    )}

                    {currentStep === 4 && (
                      <div className="space-y-4">
                        <p className="text-muted-foreground">
                          Implementação das decisões e ações será adicionada na próxima fase.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Navegação */}
                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                  >
                    Anterior
                  </Button>
                  
                  <div className="flex space-x-2">
                    {currentStep === steps.length - 1 ? (
                      <Button type="submit" disabled={isLoading}>
                        <Save className="mr-2 h-4 w-4" />
                        {isLoading ? "Salvando..." : "Criar Análise Crítica"}
                      </Button>
                    ) : (
                      <Button type="button" onClick={handleNext}>
                        Próximo
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
