
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Indicator, IndicatorMeasurement } from '@/types/indicator';
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from '@/providers/AuthProvider';

const mapIndicatorData = (item: any): Indicator => ({
  id: item.id,
  name: item.name,
  description: item.description,
  process: item.process,
  target: item.target,
  unit: item.unit,
  frequency: item.frequency,
  dataSource: item.data_source,
  responsibleId: item.responsible_id,
  startDate: item.start_date,
  endDate: item.end_date,
  currentValue: item.current_value,
  status: item.status,
  lastUpdatedAt: item.last_updated_at,
  createdAt: item.created_at,
  applicableStandards: item.applicable_standards,
  indicatorCategory: item.indicator_category,
  indicatorType: item.indicator_type,
  regulatoryRequirement: item.regulatory_requirement,
  environmentalAspect: item.environmental_aspect,
  safetyHazard: item.safety_hazard,
  legalRequirementRef: item.legal_requirement_ref,
  measurementMethod: item.measurement_method,
  baselineValue: item.baseline_value,
  higher_is_better: item.higher_is_better,
});

const fetchIndicators = async (clientId: string): Promise<Indicator[]> => {
  const { data, error } = await supabase
    .from('indicators')
    .select('*')
    .eq('client_id', clientId)
    .order('name');
  if (error) throw new Error(error.message);
  return (data || []).map(mapIndicatorData);
};

export const useIndicatorsQuery = () => {
  const { session } = useAuth();
  const clientId = (session as any)?.client_id as string | undefined;
  return useQuery({
    queryKey: ['indicators', clientId],
    queryFn: () => fetchIndicators(clientId!),
    enabled: !!clientId,
  });
};

const fetchIndicatorMeasurements = async (indicatorId: string, clientId: string): Promise<IndicatorMeasurement[]> => {
    const { data, error } = await supabase
        .from('indicator_measurements')
        .select('*')
        .eq('indicator_id', indicatorId)
        .eq('client_id', clientId)
        .order('date', { ascending: false });

    if (error) throw new Error(error.message);
    
    return data.map(item => ({
      id: item.id,
      indicatorId: item.indicator_id,
      value: item.value,
      date: item.date,
      notes: item.notes,
      createdBy: item.created_by,
      createdAt: item.created_at,
    })) as IndicatorMeasurement[];
};

export const useIndicatorMeasurementsQuery = (indicatorId: string | null) => {
  const { session } = useAuth();
  const clientId = (session as any)?.client_id as string | undefined;
  return useQuery({
    queryKey: ['indicatorMeasurements', indicatorId, clientId],
    queryFn: () => fetchIndicatorMeasurements(indicatorId!, clientId!),
    enabled: !!indicatorId && !!clientId,
  });
};

type NewMeasurementPayload = Omit<IndicatorMeasurement, 'id' | 'createdAt' | 'createdBy'>;

export const useAddIndicatorMeasurementMutation = () => {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { session } = useAuth();
    const clientId = (session as any)?.client_id as string | undefined;

    return useMutation({
        mutationFn: async (newMeasurement: NewMeasurementPayload) => {
          const { error } = await supabase.from('indicator_measurements').insert({
              indicator_id: newMeasurement.indicatorId,
              value: newMeasurement.value,
              date: newMeasurement.date,
              notes: newMeasurement.notes,
              client_id: clientId,
          });
          if (error) throw new Error(error.message);
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['indicatorMeasurements', variables.indicatorId, clientId] });
            toast({ title: 'Sucesso', description: 'Medição adicionada com sucesso.' });
        },
        onError: (error: any) => {
            toast({ title: 'Erro', description: `Não foi possível adicionar a medição: ${error.message}`, variant: 'destructive' });
        }
    });
};
