import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { 
  Organization, 
  Company, 
  UserOrganizationData, 
  CompanyHierarchyData, 
  OrganizationContext,
  OrganizationContextState 
} from '@/types/multiempresa';

const OrganizationContextInstance = createContext<OrganizationContext | null>(null);

const STORAGE_KEYS = {
  CURRENT_ORGANIZATION: 'isodoc_current_organization',
  CURRENT_COMPANY: 'isodoc_current_company',
};

interface OrganizationProviderProps {
  children: React.ReactNode;
}

export function OrganizationProvider({ children }: OrganizationProviderProps) {
  const [state, setState] = useState<OrganizationContextState>({
    currentOrganization: null,
    currentCompany: null,
    userOrganizations: [],
    companyHierarchy: [],
    isLoading: true,
    error: null,
  });

  const { toast } = useToast();

  // Carregar dados iniciais
  const loadInitialData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      // Buscar organizações do usuário
      const { data: userOrgs, error: userOrgsError } = await supabase.rpc(
        'get_user_organizations',
        { user_id_param: user.id }
      );

      if (userOrgsError) {
        throw new Error(`Erro ao carregar organizações: ${userOrgsError.message}`);
      }

      const organizations: UserOrganizationData[] = userOrgs?.map(org => ({
        organization_id: org.organization_id,
        organization_name: org.organization_name,
        access_level: org.access_level,
        companies: Array.isArray(org.companies) 
          ? (org.companies as any[]).map(company => ({
              id: company.id,
              nome_fantasia: company.nome_fantasia,
              company_type: company.company_type,
              region: company.region
            }))
          : []
      })) || [];
      setState(prev => ({ ...prev, userOrganizations: organizations }));

      // Tentar carregar organização e empresa salvas
      let currentOrg: Organization | null = null;
      let currentComp: Company | null = null;

      const savedOrgId = localStorage.getItem(STORAGE_KEYS.CURRENT_ORGANIZATION);
      const savedCompId = localStorage.getItem(STORAGE_KEYS.CURRENT_COMPANY);

      if (savedOrgId && organizations.length > 0) {
        const orgData = organizations.find(org => org.organization_id === savedOrgId);
        if (orgData) {
          // Buscar dados completos da organização
          const { data: orgDetails } = await supabase
            .from('organizations')
            .select('*')
            .eq('id', savedOrgId)
            .single();

          if (orgDetails) {
            currentOrg = {
              ...orgDetails,
              status: orgDetails.status as 'active' | 'inactive'
            };
          }
        }
      }

      // Se não tiver organização salva ou válida, usar a primeira disponível
      if (!currentOrg && organizations.length > 0) {
        const firstOrg = organizations[0];
        const { data: orgDetails } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', firstOrg.organization_id)
          .single();

        if (orgDetails) {
          currentOrg = {
            ...orgDetails,
            status: orgDetails.status as 'active' | 'inactive'
          };
        }
      }

      if (currentOrg) {
        // Carregar hierarquia da organização
        const { data: hierarchy, error: hierarchyError } = await supabase.rpc(
          'get_company_hierarchy',
          { organization_id_param: currentOrg.id }
        );

        if (!hierarchyError && hierarchy) {
          setState(prev => ({ ...prev, companyHierarchy: hierarchy }));

          // Tentar carregar empresa salva
          if (savedCompId) {
            const companyData = hierarchy.find(comp => comp.company_id === savedCompId);
            if (companyData) {
              const { data: compDetails } = await supabase
                .from('company')
                .select('*')
                .eq('id', savedCompId)
                .single();

              if (compDetails) {
                currentComp = {
                  ...compDetails,
                  company_type: compDetails.company_type as 'headquarters' | 'subsidiary' | 'branch'
                };
              }
            }
          }

          // Se não tiver empresa salva, usar a primeira (headquarters)
          if (!currentComp && hierarchy.length > 0) {
            const headquarters = hierarchy.find(comp => comp.company_type === 'headquarters') || hierarchy[0];
            const { data: compDetails } = await supabase
              .from('company')
              .select('*')
              .eq('id', headquarters.company_id)
              .single();

            if (compDetails) {
              currentComp = {
                ...compDetails,
                company_type: compDetails.company_type as 'headquarters' | 'subsidiary' | 'branch'
              };
            }
          }
        }
      }

      setState(prev => ({
        ...prev,
        currentOrganization: currentOrg,
        currentCompany: currentComp,
        isLoading: false,
      }));

      // Salvar no localStorage
      if (currentOrg) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_ORGANIZATION, currentOrg.id);
      }
      if (currentComp) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_COMPANY, currentComp.id);
      }

    } catch (error) {
      console.error('Erro ao carregar dados iniciais:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        isLoading: false,
      }));
      
      toast({
        title: "Erro",
        description: "Erro ao carregar dados da organização",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Carregar dados ao montar o componente
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Trocar organização
  const switchOrganization = useCallback(async (organizationId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      const { data: orgDetails } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', organizationId)
        .single();

      if (!orgDetails) {
        throw new Error('Organização não encontrada');
      }

      // Carregar hierarquia da nova organização
      const { data: hierarchy, error: hierarchyError } = await supabase.rpc(
        'get_company_hierarchy',
        { organization_id_param: organizationId }
      );

      if (hierarchyError) {
        throw new Error(`Erro ao carregar hierarquia: ${hierarchyError.message}`);
      }

      // Selecionar primeira empresa (headquarters) da nova organização
      let newCurrentCompany: Company | null = null;
      if (hierarchy && hierarchy.length > 0) {
        const headquarters = hierarchy.find(comp => comp.company_type === 'headquarters') || hierarchy[0];
        const { data: compDetails } = await supabase
          .from('company')
          .select('*')
          .eq('id', headquarters.company_id)
          .single();

        if (compDetails) {
          newCurrentCompany = {
            ...compDetails,
            company_type: compDetails.company_type as 'headquarters' | 'subsidiary' | 'branch'
          };
        }
      }

      setState(prev => ({
        ...prev,
        currentOrganization: {
          ...orgDetails,
          status: orgDetails.status as 'active' | 'inactive'
        },
        currentCompany: newCurrentCompany,
        companyHierarchy: hierarchy || [],
        isLoading: false,
      }));

      // Salvar no localStorage
      localStorage.setItem(STORAGE_KEYS.CURRENT_ORGANIZATION, organizationId);
      if (newCurrentCompany) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_COMPANY, newCurrentCompany.id);
      }

      toast({
        title: "Organização alterada",
        description: `Agora você está trabalhando na ${orgDetails.name}`,
      });

    } catch (error) {
      console.error('Erro ao trocar organização:', error);
      toast({
        title: "Erro",
        description: "Erro ao trocar organização",
        variant: "destructive",
      });
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [toast]);

  // Trocar empresa
  const switchCompany = useCallback(async (companyId: string) => {
    try {
      const { data: compDetails } = await supabase
        .from('company')
        .select('*')
        .eq('id', companyId)
        .single();

      if (!compDetails) {
        throw new Error('Empresa não encontrada');
      }

      setState(prev => ({
        ...prev,
        currentCompany: {
          ...compDetails,
          company_type: compDetails.company_type as 'headquarters' | 'subsidiary' | 'branch'
        },
      }));

      localStorage.setItem(STORAGE_KEYS.CURRENT_COMPANY, companyId);

      toast({
        title: "Empresa alterada",
        description: `Agora você está trabalhando na ${compDetails.nome_fantasia}`,
      });

    } catch (error) {
      console.error('Erro ao trocar empresa:', error);
      toast({
        title: "Erro",
        description: "Erro ao trocar empresa",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Verificar permissões
  const hasAccess = useCallback((level: 'read' | 'write' | 'admin' | 'master') => {
    if (!state.currentOrganization) return false;

    const userOrg = state.userOrganizations.find(
      org => org.organization_id === state.currentOrganization?.id
    );

    if (!userOrg) return false;

    const levels = ['read', 'write', 'admin', 'master'];
    const userLevel = levels.indexOf(userOrg.access_level);
    const requiredLevel = levels.indexOf(level);

    return userLevel >= requiredLevel;
  }, [state.currentOrganization, state.userOrganizations]);

  const canAccessCompany = useCallback((companyId: string) => {
    if (!state.currentOrganization) return false;

    const userOrg = state.userOrganizations.find(
      org => org.organization_id === state.currentOrganization?.id
    );

    if (!userOrg) return false;

    // Master e Admin têm acesso a todas as empresas
    if (['master', 'admin'].includes(userOrg.access_level)) {
      return true;
    }

    // Verificar se tem empresas específicas definidas
    // TODO: Implementar lógica específica quando houver restrições por empresa
    return true;
  }, [state.currentOrganization, state.userOrganizations]);

  const canAccessRegion = useCallback((region: string) => {
    if (!state.currentOrganization) return false;

    const userOrg = state.userOrganizations.find(
      org => org.organization_id === state.currentOrganization?.id
    );

    if (!userOrg) return false;

    // Master e Admin têm acesso a todas as regiões
    if (['master', 'admin'].includes(userOrg.access_level)) {
      return true;
    }

    // Verificar se tem regiões específicas definidas
    // TODO: Implementar lógica específica quando houver restrições por região
    return true;
  }, [state.currentOrganization, state.userOrganizations]);

  const contextValue: OrganizationContext = {
    ...state,
    setCurrentOrganization: (organization) => 
      setState(prev => ({ ...prev, currentOrganization: organization })),
    setCurrentCompany: (company) => 
      setState(prev => ({ ...prev, currentCompany: company })),
    switchOrganization,
    switchCompany,
    refreshData: loadInitialData,
    hasAccess,
    canAccessCompany,
    canAccessRegion,
  };

  return (
    <OrganizationContextInstance.Provider value={contextValue}>
      {children}
    </OrganizationContextInstance.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContextInstance);
  if (!context) {
    throw new Error('useOrganization deve ser usado dentro de um OrganizationProvider');
  }
  return context;
}