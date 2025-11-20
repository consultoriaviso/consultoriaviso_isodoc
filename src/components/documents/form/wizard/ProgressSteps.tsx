
import React from "react";
import { cn } from "@/lib/utils";
import { FileText, Upload, Users, Check, ArrowRight } from "lucide-react";

interface ProgressStepsProps {
  currentStep: number;
  stepsCompleted: { [key: number]: boolean };
  onStepClick: (step: number) => void;
}

export const ProgressSteps: React.FC<ProgressStepsProps> = ({
  currentStep,
  stepsCompleted,
  onStepClick,
}) => {
  return (
    <div className="relative flex items-center justify-between mx-auto max-w-3xl px-2 sm:px-10 overflow-x-auto py-4">
      {/* Linha de conexão */}
      <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 z-0"></div>
      
      {/* Círculos de etapas */}
      <div className="flex justify-between items-center w-full relative z-10 min-w-[500px]">
        {/* Etapa 1: Cadastro */}
        <div className="flex flex-col items-center">
          <div 
            className={cn(
              "flex items-center justify-center w-12 h-12 rounded-full border-2 mb-2 transition-colors cursor-pointer", 
              currentStep === 1 ? "border-primary bg-primary text-white" : 
              stepsCompleted[1] ? "border-green-500 bg-green-500 text-white" : 
              "border-gray-300 bg-white text-gray-500"
            )}
            onClick={() => onStepClick(1)}
          >
            {stepsCompleted[1] ? <Check className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
          </div>
          <span className={cn(
            "text-sm font-medium whitespace-nowrap", 
            currentStep === 1 ? "text-primary" : 
            stepsCompleted[1] ? "text-green-500" : 
            "text-gray-500"
          )}>
            Cadastro
          </span>
        </div>
        
        {/* Seta de conexão 1-2 */}
        <ArrowRight className={cn(
          "h-5 w-5 mx-2", 
          stepsCompleted[1] ? "text-green-500" : "text-gray-300"
        )} />
        
        {/* Etapa 2: Upload */}
        <div className="flex flex-col items-center">
          <div 
            className={cn(
              "flex items-center justify-center w-12 h-12 rounded-full border-2 mb-2 transition-colors cursor-pointer", 
              currentStep === 2 ? "border-primary bg-primary text-white" : 
              stepsCompleted[2] ? "border-green-500 bg-green-500 text-white" : 
              "border-gray-300 bg-white text-gray-500"
            )}
            onClick={() => stepsCompleted[1] && onStepClick(2)}
          >
            {stepsCompleted[2] ? <Check className="h-6 w-6" /> : <Upload className="h-6 w-6" />}
          </div>
          <span className={cn(
            "text-sm font-medium whitespace-nowrap", 
            currentStep === 2 ? "text-primary" : 
            stepsCompleted[2] ? "text-green-500" : 
            "text-gray-500"
          )}>
            Upload
          </span>
        </div>
        
        {/* Seta de conexão 2-3 */}
        <ArrowRight className={cn(
          "h-5 w-5 mx-2", 
          stepsCompleted[2] ? "text-green-500" : "text-gray-300"
        )} />
        
        {/* Etapa 3: Responsáveis */}
        <div className="flex flex-col items-center">
          <div 
            className={cn(
              "flex items-center justify-center w-12 h-12 rounded-full border-2 mb-2 transition-colors cursor-pointer", 
              currentStep === 3 ? "border-primary bg-primary text-white" : 
              stepsCompleted[3] ? "border-green-500 bg-green-500 text-white" : 
              "border-gray-300 bg-white text-gray-500"
            )}
            onClick={() => stepsCompleted[1] && stepsCompleted[2] && onStepClick(3)}
          >
            {stepsCompleted[3] ? <Check className="h-6 w-6" /> : <Users className="h-6 w-6" />}
          </div>
          <span className={cn(
            "text-sm font-medium whitespace-nowrap", 
            currentStep === 3 ? "text-primary" : 
            stepsCompleted[3] ? "text-green-500" : 
            "text-gray-500"
          )}>
            Responsáveis
          </span>
        </div>
      </div>
    </div>
  );
};
