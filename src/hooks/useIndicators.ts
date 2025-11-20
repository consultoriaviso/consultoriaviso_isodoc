
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Indicator } from "@/types/indicator";

export const useIndicators = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const deleteIndicator = async (id: string): Promise<boolean> => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('indicators')
        .delete()
        .eq('id', id);

      if (error) {
        toast({
          title: "Erro ao excluir indicador",
          description: error.message,
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Indicador excluído",
        description: "O indicador foi removido com sucesso.",
      });
      return true;
    } catch (error) {
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro ao excluir o indicador.",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateIndicator = async (indicator: Partial<Indicator>): Promise<boolean> => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('indicators')
        .update({
          name: indicator.name,
          description: indicator.description,
          process: indicator.process,
          target: indicator.target,
          unit: indicator.unit,
          frequency: indicator.frequency,
          data_source: indicator.dataSource,
          responsible_id: indicator.responsibleId,
          start_date: indicator.startDate,
          end_date: indicator.endDate,
          applicable_standards: indicator.applicableStandards,
          indicator_category: indicator.indicatorCategory,
          indicator_type: indicator.indicatorType,
          regulatory_requirement: indicator.regulatoryRequirement,
          environmental_aspect: indicator.environmentalAspect,
          safety_hazard: indicator.safetyHazard,
          legal_requirement_ref: indicator.legalRequirementRef,
          measurement_method: indicator.measurementMethod,
          baseline_value: indicator.baselineValue,
          updated_at: new Date().toISOString(),
        })
        .eq('id', indicator.id);

      if (error) {
        toast({
          title: "Erro ao atualizar indicador",
          description: error.message,
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Indicador atualizado",
        description: "As alterações foram salvas com sucesso.",
      });
      return true;
    } catch (error) {
      toast({
        title: "Erro inesperado",
        description: "Ocorreu um erro ao atualizar o indicador.",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    deleteIndicator,
    updateIndicator,
  };
};
