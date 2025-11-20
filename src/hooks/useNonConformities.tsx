
import { useNonConformityQueries } from "./non-conformity/useNonConformityQueries";
import { useNonConformityMutations } from "./non-conformity/useNonConformityMutations";
import { useImmediateActionMutations } from "./non-conformity/useImmediateActionMutations";
import { useCauseAnalysisMutations } from "./non-conformity/useCauseAnalysisMutations";
import { useCorrectiveActionMutations } from "./non-conformity/useCorrectiveActionMutations";
import { useEffectivenessMutations } from "./non-conformity/useEffectivenessMutations";

export function useNonConformities() {
  // Queries
  const {
    nonConformities,
    origins,
    types,
    departments,
    users,
    statistics,
    isLoadingNonConformities,
    isLoadingOrigins,
    isLoadingDepartments,
    isLoadingUsers,
    isLoadingStatistics,
    fetchNonConformityById
  } = useNonConformityQueries();

  // Non-conformity mutations
  const {
    createNonConformity,
    updateNonConformityStage,
    addOrigin,
    addType,
    cancelNonConformity,
    deleteNonConformity
  } = useNonConformityMutations();

  // Immediate action mutations
  const {
    addImmediateAction,
    completeImmediateAction
  } = useImmediateActionMutations();

  // Cause analysis mutations
  const {
    addCauseAnalysis
  } = useCauseAnalysisMutations();

  // Corrective action mutations
  const {
    addCorrectiveAction,
    completeCorrectiveAction,
    deleteCorrectiveAction
  } = useCorrectiveActionMutations();

  // Effectiveness mutations
  const {
    addEffectivenessEvaluation
  } = useEffectivenessMutations();

  return {
    // Queries
    nonConformities,
    origins,
    types,
    departments,
    users,
    statistics,
    isLoading: isLoadingNonConformities || isLoadingOrigins || isLoadingDepartments || isLoadingUsers || isLoadingStatistics,
    isLoadingNonConformities,
    isLoadingOrigins,
    isLoadingDepartments,
    isLoadingUsers,
    isLoadingStatistics,
    fetchNonConformityById,
    
    // Mutations
    createNonConformity,
    updateNonConformityStage,
    addImmediateAction,
    completeImmediateAction,
    addCauseAnalysis,
    addCorrectiveAction,
    completeCorrectiveAction,
    deleteCorrectiveAction,
    addEffectivenessEvaluation,
    cancelNonConformity,
    addOrigin,
    addType,
    deleteNonConformity
  };
}
