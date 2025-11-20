
export type ISOStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';

export type SystemType = 'specific' | 'integrated';

export interface RiskCategory {
  id: string;
  standard: ISOStandard;
  category_name: string;
  description?: string;
  color: string;
  created_at: string;
}

export interface AssessmentCriteria {
  id: string;
  standard: ISOStandard;
  probability_scale: Record<string, string>;
  impact_scale: Record<string, string>;
  additional_factors: Record<string, any>;
  matrix_colors: Record<string, string>;
  created_at: string;
  updated_at: string;
}

export interface StandardSpecificFields {
  [key: string]: any;
  iso_9001?: {
    contexto_organizacional?: string;
    partes_interessadas?: string[];
    processos_afetados?: string[];
    impacto_conformidade?: string;
  };
  iso_14001?: {
    aspectos_ambientais?: string[];
    condicoes_anormais?: string;
    requisitos_legais?: string[];
    significancia_ambiental?: number;
    ciclo_vida?: string;
  };
  iso_45001?: {
    perigos_identificados?: string[];
    pessoas_expostas?: string[];
    atividades_rotineiras?: boolean;
    requisitos_sso?: string[];
    fatores_humanos?: string;
    exposicao?: number;
  };
}

export interface MultiStandardRiskOpportunity extends Omit<import('./risk-opportunity').RiskOpportunity, 'id'> {
  id: string;
  applicable_standards: ISOStandard[];
  system_type: SystemType;
  category_iso_9001?: string;
  category_iso_14001?: string;
  category_iso_45001?: string;
  specific_fields: StandardSpecificFields;
}
