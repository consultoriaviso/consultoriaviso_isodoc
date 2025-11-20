import { useOrganization } from '@/contexts/OrganizationContext';
import { MultiEmpresaFilters } from '@/types/multiempresa';

/**
 * Hook para facilitar o uso do contexto multiempresa
 * Fornece utilitários e validações comuns
 */
export function useMultiempresa() {
  const context = useOrganization();

  /**
   * Filtros para queries baseados na empresa/organização atual
   */
  const getBaseFilters = (): MultiEmpresaFilters => ({
    organizationIds: context.currentOrganization ? [context.currentOrganization.id] : undefined,
    companyIds: context.currentCompany ? [context.currentCompany.id] : undefined,
  });

  /**
   * Filtros baseados nas permissões do usuário
   */
  const getPermissionFilters = (): MultiEmpresaFilters => {
    const baseFilters = getBaseFilters();
    
    // Se o usuário tem acesso master/admin, pode ver todas as empresas da organização
    if (context.hasAccess('admin')) {
      return {
        organizationIds: baseFilters.organizationIds,
        // Não restringe por empresa específica
      };
    }

    // Caso contrário, restringe à empresa atual
    return baseFilters;
  };

  /**
   * Verifica se o usuário pode executar operações em uma empresa específica
   */
  const canOperateOnCompany = (companyId?: string): boolean => {
    if (!companyId) return false;
    if (!context.currentOrganization) return false;
    
    return context.canAccessCompany(companyId);
  };

  /**
   * Verifica se o usuário pode criar registros na empresa atual
   */
  const canCreateRecords = (): boolean => {
    return context.hasAccess('write') && !!context.currentCompany;
  };

  /**
   * Verifica se o usuário pode editar registros
   */
  const canEditRecords = (): boolean => {
    return context.hasAccess('write');
  };

  /**
   * Verifica se o usuário pode deletar registros
   */
  const canDeleteRecords = (): boolean => {
    return context.hasAccess('admin');
  };

  /**
   * Dados para inserção em novos registros
   */
  const getRecordInsertData = () => ({
    organization_id: context.currentOrganization?.id || null,
    company_id: context.currentCompany?.id || null,
  });

  /**
   * Informações sobre o contexto atual
   */
  const getContextInfo = () => ({
    organizationName: context.currentOrganization?.name,
    companyName: context.currentCompany?.nome_fantasia,
    companyType: context.currentCompany?.company_type,
    region: context.currentCompany?.region,
    hasMultipleOrganizations: context.userOrganizations.length > 1,
    hasMultipleCompanies: context.companyHierarchy.length > 1,
  });

  return {
    ...context,
    // Filtros
    getBaseFilters,
    getPermissionFilters,
    
    // Permissões
    canOperateOnCompany,
    canCreateRecords,
    canEditRecords,
    canDeleteRecords,
    
    // Dados para inserção
    getRecordInsertData,
    
    // Informações do contexto
    getContextInfo,
  };
}