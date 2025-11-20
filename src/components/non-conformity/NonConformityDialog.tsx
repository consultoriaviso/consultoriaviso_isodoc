
import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNonConformities } from "@/hooks/useNonConformities";
import { useAuth } from "@/providers/AuthProvider";
import { IdentificationTab } from "./tabs/IdentificationTab";
import { ImmediateActionTab } from "./tabs/ImmediateActionTab";
import { CauseAnalysisTab } from "./tabs/CauseAnalysisTab";
import { CorrectiveActionTab } from "./tabs/CorrectiveActionTab";
import { EffectivenessTab } from "./tabs/EffectivenessTab";
import { Spinner } from "@/components/management-review/Spinner";
import { toast } from "sonner";
import { 
  NonConformity, 
  NonConformityImmediateAction, 
  NonConformityCauseAnalysis,
  NonConformityCorrectiveAction,
  NonConformityEffectiveness 
} from "@/types/non-conformity";
import { usePermissions } from "@/hooks/usePermissions";

interface NonConformityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nonConformityId: string | null;
  initialTab?: string;
}

export const NonConformityDialog = ({
  open,
  onOpenChange,
  nonConformityId,
  initialTab,
}: NonConformityDialogProps) => {
  const [activeTab, setActiveTab] = useState("identification");
  const [isLoading, setIsLoading] = useState(false);
  const [nonConformity, setNonConformity] = useState<NonConformity | null>(null);
  const [immediateActions, setImmediateActions] = useState<NonConformityImmediateAction[]>([]);
  const [causeAnalysis, setCauseAnalysis] = useState<NonConformityCauseAnalysis[]>([]);
  const [correctiveActions, setCorrectiveActions] = useState<NonConformityCorrectiveAction[]>([]);
  const [effectiveness, setEffectiveness] = useState<NonConformityEffectiveness[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const loadingAttemptsRef = useRef(0);
  const { session } = useAuth();
  const { hasFullAccess } = usePermissions();

  const { fetchNonConformityById } = useNonConformities();

  // Função para carregar os dados da não conformidade
  const loadNonConformityData = async (id: string) => {
    if (!id) return;
    
    // Verificar se já estamos carregando dados
    if (isLoading) return;
    
    setIsLoading(true);
    setDataLoaded(false);
    
    try {
      console.log(`Loading non-conformity data for ID: ${id}`);
      loadingAttemptsRef.current += 1;
      
      // Limitar tentativas para evitar loops infinitos
      if (loadingAttemptsRef.current > 3) {
        throw new Error("Excedeu o número máximo de tentativas de carregamento");
      }
      
      const data = await fetchNonConformityById(id);
      
      if (!data || !data.nonConformity) {
        throw new Error("Failed to load non-conformity data");
      }
      
      // Resetar contador de tentativas após sucesso
      loadingAttemptsRef.current = 0;
      
      setNonConformity(data.nonConformity);
      setImmediateActions(data.immediateActions || []);
      setCauseAnalysis(data.causeAnalysis || []);
      setCorrectiveActions(data.correctiveActions || []);
      setEffectiveness(data.effectiveness || []);
      
      // Decidir qual aba mostrar
      const nc = data.nonConformity;
      
      // Verificar responsabilidades do usuário
      const userIsImmediateActionResponsible = 
        session?.user_id && nc.immediate_action_responsible === session.user_id;
        
      const userIsCauseAnalysisResponsible = 
        session?.user_id && nc.cause_analysis_responsible === session.user_id;
        
      const userIsCorrectiveActionResponsible = 
        session?.user_id && nc.corrective_action_responsible === session.user_id;
        
      const userIsEffectivenessResponsible = 
        session?.user_id && nc.effectiveness_evaluation_responsible === session.user_id;

      // Definir aba com base em initialTab, responsabilidade do usuário ou estágio atual
      if (initialTab) {
        console.log(`Setting tab to initialTab: ${initialTab}`);
        setActiveTab(initialTab);
      } else if (userIsImmediateActionResponsible && nc.current_stage >= 2) {
        // Corrigido: usuários responsáveis pela ação imediata podem ver a aba mesmo que current_stage > 2
        console.log("User is immediate action responsible, setting tab to immediate-action");
        setActiveTab("immediate-action");
      } else if (userIsCauseAnalysisResponsible && nc.current_stage >= 3) {
        // Corrigido: usuários responsáveis pela análise de causa podem ver a aba mesmo que current_stage > 3
        console.log("User is cause analysis responsible, setting tab to cause-analysis");
        setActiveTab("cause-analysis");
      } else if (userIsCorrectiveActionResponsible && nc.current_stage >= 4) {
        // Corrigido: usuários responsáveis pela ação corretiva podem ver a aba mesmo que current_stage > 4
        console.log("User is corrective action responsible, setting tab to corrective-action");
        setActiveTab("corrective-action");
      } else if (userIsEffectivenessResponsible && nc.current_stage >= 5) {
        console.log("User is effectiveness responsible, setting tab to effectiveness");
        setActiveTab("effectiveness");
      } else {
        // Caso contrário, definir com base no estágio atual
        console.log(`Setting tab based on current stage: ${nc.current_stage}`);
        switch (nc.current_stage) {
          case 1:
            setActiveTab("identification");
            break;
          case 2:
            setActiveTab("immediate-action");
            break;
          case 3:
            setActiveTab("cause-analysis");
            break;
          case 4:
            setActiveTab("corrective-action");
            break;
          case 5:
            setActiveTab("effectiveness");
            break;
          default:
            setActiveTab("identification");
        }
      }
      
      setDataLoaded(true);
      setIsLoading(false);
    } catch (error) {
      console.error("Error loading non-conformity:", error);
      setIsLoading(false);
      
      // Mostrar mensagem de erro, mas não fechar o diálogo automaticamente
      toast.error("Erro ao carregar a não conformidade. Verifique sua conexão.");
    }
  };

  // Controlar o carregamento dos dados quando o diálogo abre
  useEffect(() => {
    // Reiniciar estados quando o diálogo fecha
    if (!open) {
      // Não limpar imediatamente os dados para evitar flickering no fechamento
      return;
    }
    
    // Quando o diálogo abre
    if (open) {
      // Se não tiver ID, limpar dados (nova não conformidade)
      if (!nonConformityId) {
        setNonConformity(null);
        setImmediateActions([]);
        setCauseAnalysis([]);
        setCorrectiveActions([]);
        setEffectiveness([]);
        setActiveTab("identification");
        setDataLoaded(true);
        setIsLoading(false);
        loadingAttemptsRef.current = 0;
        return;
      }
      
      // Se tiver ID, carregar dados
      loadNonConformityData(nonConformityId);
    }
  }, [open, nonConformityId]);

  // Resetar estado quando o diálogo fecha
  useEffect(() => {
    if (!open) {
      // Esperar um pouco para limpar os dados, para evitar flickering
      const timer = setTimeout(() => {
        loadingAttemptsRef.current = 0;
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  const getTabDisabledStatus = (tabValue: string) => {
    if (!nonConformityId) {
      // Nova não conformidade, apenas a aba de identificação está habilitada
      return tabValue !== "identification";
    }

    // Para não conformidades existentes, habilitar abas com base no estágio atual
    if (!nonConformity) return true;

    // Permitir que administradores ou o criador acessem todas as abas independentemente do estágio
    if (hasFullAccess || (session?.user_id && nonConformity.created_by === session.user_id)) {
      return false;
    }

    // Verificar se o usuário é responsável pela etapa específica
    const isUserResponsibleForTab = (
      (tabValue === "immediate-action" && session?.user_id === nonConformity.immediate_action_responsible) ||
      (tabValue === "cause-analysis" && session?.user_id === nonConformity.cause_analysis_responsible) ||
      (tabValue === "corrective-action" && session?.user_id === nonConformity.corrective_action_responsible) ||
      (tabValue === "effectiveness" && session?.user_id === nonConformity.effectiveness_evaluation_responsible)
    );

    // Se o usuário for responsável pela aba específica, permitir acesso mesmo que o estágio atual seja maior
    if (isUserResponsibleForTab) {
      return false;
    }

    // Para outros usuários, seguir a lógica padrão baseada no estágio
    switch (tabValue) {
      case "identification":
        return false;
      case "immediate-action":
        return nonConformity.current_stage < 2;
      case "cause-analysis":
        return nonConformity.current_stage < 3;
      case "corrective-action":
        return nonConformity.current_stage < 4;
      case "effectiveness":
        return nonConformity.current_stage < 5;
      default:
        return false;
    }
  };

  const getDialogTitle = () => {
    if (isLoading) return "Carregando...";
    if (!nonConformityId) return "Nova Não Conformidade";
    return nonConformity?.code ? `${nonConformity.code} - ${nonConformity.title || "Não Conformidade"}` : "Não Conformidade";
  };

  // Evitar renderização até termos dados ou confirmação de que é uma nova entrada
  const shouldRenderContent = (nonConformityId === null) || (nonConformityId && dataLoaded);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Spinner className="h-8 w-8" />
          </div>
        ) : !shouldRenderContent ? (
          <div className="flex justify-center items-center py-12">
            <Spinner className="h-8 w-8" />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={handleTabChange} defaultValue="identification">
            <TabsList className="w-full">
              <TabsTrigger
                value="identification"
                disabled={getTabDisabledStatus("identification")}
                className="flex-1"
              >
                1. Identificação
              </TabsTrigger>
              <TabsTrigger
                value="immediate-action"
                disabled={getTabDisabledStatus("immediate-action")}
                className="flex-1"
              >
                2. Ação Imediata
              </TabsTrigger>
              <TabsTrigger
                value="cause-analysis"
                disabled={getTabDisabledStatus("cause-analysis")}
                className="flex-1"
              >
                3. Análise de Causa
              </TabsTrigger>
              <TabsTrigger
                value="corrective-action"
                disabled={getTabDisabledStatus("corrective-action")}
                className="flex-1"
              >
                4. Ação Corretiva
              </TabsTrigger>
              <TabsTrigger
                value="effectiveness"
                disabled={getTabDisabledStatus("effectiveness")}
                className="flex-1"
              >
                5. Eficácia
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="identification">
              <IdentificationTab
                nonConformity={nonConformity}
                isNew={!nonConformityId}
                onDialogClose={() => onOpenChange(false)}
              />
            </TabsContent>

            <TabsContent value="immediate-action">
              <ImmediateActionTab
                nonConformity={nonConformity}
                immediateActions={immediateActions}
              />
            </TabsContent>

            <TabsContent value="cause-analysis">
              <CauseAnalysisTab
                nonConformity={nonConformity}
                causeAnalysis={causeAnalysis}
              />
            </TabsContent>

            <TabsContent value="corrective-action">
              <CorrectiveActionTab
                nonConformity={nonConformity}
                correctiveActions={correctiveActions}
              />
            </TabsContent>

            <TabsContent value="effectiveness">
              <EffectivenessTab
                nonConformity={nonConformity}
                effectiveness={effectiveness}
              />
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
};
