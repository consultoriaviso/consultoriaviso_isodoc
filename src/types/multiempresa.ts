// Tipos para o sistema multiempresa

export interface Organization {
  id: string;
  name: string;
  code: string;
  description?: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  nome_fantasia: string;
  razao_social: string;
  cnpj: string;
  organization_id: string;
  company_type: 'headquarters' | 'subsidiary' | 'branch';
  parent_company_id?: string;
  region?: string;
  is_active: boolean;
  created_at: string;
}

export interface CompanyHierarchy {
  id: string;
  organization_id: string;
  company_id: string;
  parent_company_id?: string;
  company_type: 'headquarters' | 'subsidiary' | 'branch';
  region?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserOrganizationAccess {
  id: string;
  user_id: string;
  organization_id: string;
  access_level: 'read' | 'write' | 'admin' | 'master';
  specific_companies?: string[];
  regions?: string[];
  granted_by?: string;
  granted_at: string;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserOrganizationData {
  organization_id: string;
  organization_name: string;
  access_level: string;
  companies: Array<{
    id: string;
    nome_fantasia: string;
    company_type: string;
    region?: string;
  }>;
}

export interface CompanyHierarchyData {
  company_id: string;
  company_name: string;
  parent_id?: string;
  company_type: string;
  region?: string;
  level: number;
}

export interface OrganizationContext {
  currentOrganization: Organization | null;
  currentCompany: Company | null;
  userOrganizations: UserOrganizationData[];
  companyHierarchy: CompanyHierarchyData[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setCurrentOrganization: (organization: Organization) => void;
  setCurrentCompany: (company: Company) => void;
  switchOrganization: (organizationId: string) => Promise<void>;
  switchCompany: (companyId: string) => Promise<void>;
  refreshData: () => Promise<void>;
  
  // Permissions
  hasAccess: (level: 'read' | 'write' | 'admin' | 'master') => boolean;
  canAccessCompany: (companyId: string) => boolean;
  canAccessRegion: (region: string) => boolean;
}

export interface OrganizationContextState {
  currentOrganization: Organization | null;
  currentCompany: Company | null;
  userOrganizations: UserOrganizationData[];
  companyHierarchy: CompanyHierarchyData[];
  isLoading: boolean;
  error: string | null;
}

// Filtros para busca e relatórios
export interface MultiEmpresaFilters {
  organizationIds?: string[];
  companyIds?: string[];
  regions?: string[];
  companyTypes?: ('headquarters' | 'subsidiary' | 'branch')[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// Configurações de permissão
export interface PermissionTemplate {
  name: string;
  description: string;
  access_level: 'read' | 'write' | 'admin' | 'master';
  modules: {
    [key: string]: {
      access: 'none' | 'view' | 'edit';
      roles: {
        elaborador: boolean;
        revisor: boolean;
        aprovador: boolean;
      };
    };
  };
}

// Para auditoria
export interface MultiEmpresaAuditLog {
  id: string;
  user_id: string;
  organization_id: string;
  company_id?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  old_data?: any;
  new_data?: any;
  timestamp: string;
  ip_address?: string;
  user_agent?: string;
}