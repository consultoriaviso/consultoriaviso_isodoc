
import React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertCircle } from "lucide-react";

interface ProcessWizardNavigationProps {
  currentStep: number;
  isStepComplete: boolean;
  isLastStep: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onCancel: () => void;
  showCancelDialog?: boolean;
  onShowCancelDialog?: (show: boolean) => void;
}

export const ProcessWizardNavigation: React.FC<ProcessWizardNavigationProps> = ({
  currentStep,
  isStepComplete,
  isLastStep,
  onPrevious,
  onNext,
  onCancel,
  showCancelDialog = false,
  onShowCancelDialog = () => {},
}) => {
  return (
    <>
      <div className="flex justify-between pt-4 mt-6 sticky bottom-0 bg-white pb-2 border-t">
        <div>
          {currentStep > 1 ? (
            <Button 
              type="button" 
              variant="outline" 
              onClick={onPrevious}
            >
              Voltar
            </Button>
          ) : (
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onShowCancelDialog(true)}
            >
              Cancelar
            </Button>
          )}
        </div>
        <div>
          {!isLastStep ? (
            <Button 
              type="button"
              disabled={!isStepComplete}
              onClick={onNext}
            >
              Próximo
            </Button>
          ) : (
            <Button 
              type="submit"
              disabled={!isStepComplete}
              className="bg-green-600 hover:bg-green-700"
            >
              Finalizar
            </Button>
          )}
        </div>
      </div>

      <Dialog open={showCancelDialog} onOpenChange={onShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              Cancelar Processo
            </DialogTitle>
          </DialogHeader>
          <p>Tem certeza que deseja cancelar? Todas as informações inseridas serão perdidas.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => onShowCancelDialog(false)}>Continuar Editando</Button>
            <Button variant="destructive" onClick={onCancel}>Confirmar Cancelamento</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
