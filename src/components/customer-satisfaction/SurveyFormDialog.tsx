
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { MultiStandardSurveyBuilder } from "./MultiStandardSurveyBuilder";
import { SurveyRecipientsStep } from "./SurveyRecipientsStep";
import { SurveyEmailStep } from "./SurveyEmailStep";
import { SurveyPreviewStep } from "./SurveyPreviewStep";

interface SurveyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Step = 'builder' | 'recipients' | 'email' | 'preview';

export function SurveyFormDialog({ open, onOpenChange }: SurveyFormDialogProps) {
  const [currentStep, setCurrentStep] = useState<Step>('builder');
  const [surveyData, setSurveyData] = useState({
    title: "",
    description: "",
    applicable_standards: [],
    survey_type: 'customer_satisfaction',
    custom_questions: [],
    recipients: [],
    emailConfig: {
      subject: "",
      message: "",
      senderName: "",
      senderEmail: ""
    }
  });

  const handleBack = () => {
    if (currentStep === 'recipients') setCurrentStep('builder');
    else if (currentStep === 'email') setCurrentStep('recipients');
    else if (currentStep === 'preview') setCurrentStep('email');
    else onOpenChange(false);
  };

  const handleNext = (data: any) => {
    setSurveyData({ ...surveyData, ...data });
    
    if (currentStep === 'builder') setCurrentStep('recipients');
    else if (currentStep === 'recipients') setCurrentStep('email');
    else if (currentStep === 'email') setCurrentStep('preview');
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'builder': return 'Criação de Pesquisa Multi-Standard';
      case 'recipients': return 'Seleção de Destinatários';
      case 'email': return 'Configuração de E-mail';
      case 'preview': return 'Revisão e Envio';
      default: return 'Nova Pesquisa';
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'builder': return 'Configure tipo, normas e perguntas da pesquisa';
      case 'recipients': return 'Selecione as partes interessadas que receberão a pesquisa';
      case 'email': return 'Configure o e-mail que será enviado aos destinatários';
      case 'preview': return 'Revise todas as informações antes do envio';
      default: return '';
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'builder':
        return <MultiStandardSurveyBuilder data={surveyData} onNext={handleNext} />;
      case 'recipients':
        return <SurveyRecipientsStep data={surveyData} onNext={handleNext} onBack={handleBack} />;
      case 'email':
        return <SurveyEmailStep data={surveyData} onNext={handleNext} onBack={handleBack} />;
      case 'preview':
        return <SurveyPreviewStep data={surveyData} onNext={handleNext} onBack={handleBack} onComplete={() => onOpenChange(false)} />;
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader className="sticky top-0 bg-white border-b pb-4 mb-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="p-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {currentStep === 'builder' ? 'Fechar' : 'Voltar'}
            </Button>
            <div>
              <DialogTitle>{getStepTitle()}</DialogTitle>
              <p className="text-sm text-muted-foreground">{getStepDescription()}</p>
            </div>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {renderStep()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
