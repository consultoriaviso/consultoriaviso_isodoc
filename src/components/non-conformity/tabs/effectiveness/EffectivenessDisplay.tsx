
import React from "react";
import { format } from "date-fns";
import { CheckCircle, XCircle } from "lucide-react";
import { NonConformityEffectiveness } from "@/types/non-conformity";
import { User } from "@/types/non-conformity";

interface EffectivenessDisplayProps {
  effectiveness: NonConformityEffectiveness;
  users: User[] | undefined;
  isNonConformityClosed: boolean;
}

export const EffectivenessDisplay = ({ 
  effectiveness, 
  users,
  isNonConformityClosed 
}: EffectivenessDisplayProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Avaliação de Eficácia</h3>
      
      <div className="border p-4 rounded-md space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="font-medium">Status:</span>
            {effectiveness.is_effective ? (
              <div className="flex items-center text-green-600">
                <CheckCircle className="h-5 w-5 mr-1" />
                <span>Eficaz</span>
              </div>
            ) : (
              <div className="flex items-center text-red-600">
                <XCircle className="h-5 w-5 mr-1" />
                <span>Não Eficaz</span>
              </div>
            )}
          </div>
          <div>
            <span className="text-sm text-muted-foreground">
              Concluído em {format(new Date(effectiveness.conclusion_date), "dd/MM/yyyy")}
            </span>
          </div>
        </div>
        
        <div>
          <h4 className="text-sm font-medium mb-2">Descrição da Avaliação</h4>
          <div className="bg-muted p-3 rounded-md">
            {effectiveness.evaluation_description}
          </div>
        </div>
        
        <div>
          <h4 className="text-sm font-medium mb-2">Responsável</h4>
          <div>
            {users?.find(u => u.id === effectiveness.responsible_id)?.username || "N/A"}
          </div>
        </div>
      </div>
      
      {isNonConformityClosed && (
        <div className="flex justify-center">
          <div className="bg-green-100 text-green-800 px-4 py-2 rounded-md flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" />
            <span>Não Conformidade Encerrada</span>
          </div>
        </div>
      )}
    </div>
  );
};
