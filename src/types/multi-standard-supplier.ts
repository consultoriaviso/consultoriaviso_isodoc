
import { Json } from "@/integrations/supabase/types";

// Enums para as normas aplicáveis
export type SupplierStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';

// Categorias de fornecedores por norma
export type SupplierCategory = 'quality' | 'environmental' | 'safety' | 'integrated';

// Níveis de criticidade
export type CriticalityLevel = 'low' | 'medium' | 'high' | 'critical';

// Tipos de documento específicos
export type DocumentType = 
  | 'license_operation' | 'license_installation' | 'certificate_waste' 
  | 'analysis_effluent' | 'report_emissions' | 'certificate_cndt'
  | 'certificate_nr35' | 'certificate_nr18' | 'analysis_ltcat'
  | 'report_ergonomic' | 'certificate_iso9001' | 'analysis_quality';

// Interface para certificações
export interface SupplierCertification {
  id: string;
  type: DocumentType;
  name: string;
  issuing_body: string;
  issue_date: string;
  expiry_date: string;
  document_number?: string;
  file_url?: string;
  status: 'valid' | 'expired' | 'pending_renewal';
}

// Interface para licenças ambientais
export interface EnvironmentalLicense {
  id: string;
  license_type: 'operation' | 'installation' | 'preliminary';
  license_number: string;
  issuing_agency: string;
  issue_date: string;
  expiry_date: string;
  conditions: string[];
  file_url?: string;
  status: 'valid' | 'expired' | 'suspended';
}

// Interface para certificações de segurança
export interface SafetyCertification {
  id: string;
  certification_type: 'nr' | 'ohsas' | 'iso45001' | 'other';
  name: string;
  nr_reference?: string;
  issuing_body: string;
  issue_date: string;
  expiry_date: string;
  scope: string;
  file_url?: string;
  status: 'valid' | 'expired' | 'suspended';
}

// Interface para requisitos legais
export interface LegalRequirement {
  id: string;
  requirement_type: 'environmental' | 'safety' | 'quality';
  legal_reference: string;
  description: string;
  compliance_status: 'compliant' | 'non_compliant' | 'pending';
  evidence_url?: string;
  verification_date: string;
  next_verification: string;
}

// Interface para critérios de avaliação específicos
export interface EvaluationCriterionByStandard {
  id: string;
  standard: SupplierStandard;
  supplier_category: SupplierCategory;
  criterion_name: string;
  criterion_description?: string;
  default_weight: number;
  is_mandatory: boolean;
  legal_requirement_ref?: string;
  created_at: string;
}

// Interface para documentos obrigatórios
export interface RequiredDocument {
  id: string;
  supplier_category: SupplierCategory;
  applicable_standard: SupplierStandard;
  document_type: DocumentType;
  document_name: string;
  is_mandatory: boolean;
  validity_period_months?: number;
  legal_requirement_ref?: string;
  verification_frequency_days: number;
  created_at: string;
}

// Interface para alertas de fornecedores
export interface SupplierAlert {
  id: string;
  supplier_id: string;
  alert_type: 'certification_expiry' | 'evaluation_due' | 'document_missing' | 'compliance_issue';
  priority: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  due_date?: string;
  resolved: boolean;
  resolved_at?: string;
  created_at: string;
}

// Interface expandida para fornecedores multi-standard
export interface MultiStandardSupplier {
  id: string;
  name: string;
  tax_id: string;
  type: 'RawMaterial' | 'Service' | 'FinishedProduct' | 'Other';
  email?: string;
  phone?: string;
  responsible?: string;
  location?: string;
  document_urls?: string[];
  evaluation_criteria: Json;
  status: 'UnderEvaluation' | 'Approved' | 'Conditional' | 'Rejected' | 'Suspended';
  last_evaluation_date?: string;
  next_evaluation_date?: string;
  evaluation_frequency: number;
  created_at: string;
  updated_at: string;
  created_by?: string;
  
  // Campos multi-standard
  applicable_standards: SupplierStandard[];
  supplier_category: SupplierCategory;
  certifications: SupplierCertification[];
  environmental_licenses: EnvironmentalLicense[];
  safety_certifications: SafetyCertification[];
  legal_requirements: LegalRequirement[];
  criticality_level: CriticalityLevel;
  monitoring_frequency: number;
}

// Interface para avaliação expandida
export interface MultiStandardSupplierEvaluation {
  id: string;
  supplier_id: string;
  date: string;
  method: 'Documentary' | 'SiteVisit' | 'SampleTest';
  scores: Json;
  final_score: number;
  evidence_urls?: string[];
  status: 'Approved' | 'Conditional' | 'Rejected';
  responsible_id?: string;
  created_at: string;
  updated_at: string;
  
  // Campos específicos por norma
  environmental_assessment: {
    licenses_verified?: boolean;
    waste_management_score?: number;
    emissions_compliance?: boolean;
    resource_efficiency_score?: number;
    environmental_incidents?: number;
  };
  safety_assessment: {
    certifications_verified?: boolean;
    accident_history_score?: number;
    training_compliance?: boolean;
    safety_procedures_score?: number;
    safety_incidents?: number;
  };
  legal_compliance_check: {
    legal_requirements_met?: boolean;
    compliance_percentage?: number;
    non_compliances?: string[];
    remediation_plan?: string;
  };
  certification_verification: {
    verified_certifications?: string[];
    expired_certifications?: string[];
    missing_certifications?: string[];
    verification_date?: string;
  };
  improvement_recommendations?: string[];
}

// Interface para filtros multi-standard
export interface SupplierFilters {
  searchTerm?: string;
  applicable_standards?: SupplierStandard[];
  supplier_category?: SupplierCategory;
  criticality_level?: CriticalityLevel;
  status?: string;
  certification_status?: 'valid' | 'expired' | 'expiring_soon';
  compliance_status?: 'compliant' | 'non_compliant' | 'pending';
}

// Interface para estatísticas multi-standard
export interface SupplierStatistics {
  total: number;
  byStandard: {
    iso9001: number;
    iso14001: number;
    iso45001: number;
    integrated: number;
  };
  byCategory: {
    quality: number;
    environmental: number;
    safety: number;
    integrated: number;
  };
  byCriticality: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  byStatus: {
    approved: number;
    underEvaluation: number;
    conditional: number;
    rejected: number;
    suspended: number;
  };
  alerts: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  compliance: {
    compliant: number;
    nonCompliant: number;
    pending: number;
  };
}

// Constantes para labels e mapeamentos
export const SUPPLIER_STANDARD_LABELS: Record<SupplierStandard, string> = {
  'ISO_9001': 'ISO 9001 - Qualidade',
  'ISO_14001': 'ISO 14001 - Ambiental',
  'ISO_45001': 'ISO 45001 - SSO'
};

export const SUPPLIER_CATEGORY_LABELS: Record<SupplierCategory, string> = {
  'quality': 'Qualidade',
  'environmental': 'Ambiental',
  'safety': 'Segurança e Saúde Ocupacional',
  'integrated': 'Sistema Integrado'
};

export const CRITICALITY_LEVEL_LABELS: Record<CriticalityLevel, string> = {
  'low': 'Baixa',
  'medium': 'Média',
  'high': 'Alta',
  'critical': 'Crítica'
};

export const ALERT_TYPE_LABELS = {
  'certification_expiry': 'Vencimento de Certificação',
  'evaluation_due': 'Avaliação Pendente',
  'document_missing': 'Documento Faltante',
  'compliance_issue': 'Questão de Conformidade'
};

export const ALERT_PRIORITY_COLORS = {
  'low': 'bg-blue-100 text-blue-800',
  'medium': 'bg-yellow-100 text-yellow-800',
  'high': 'bg-orange-100 text-orange-800',
  'critical': 'bg-red-100 text-red-800'
};
