
export type ISOStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';

export type DocumentCategory = 'quality' | 'environmental' | 'safety' | 'integrated';

export type DocumentTypeSpecific = 
  // ISO 9001
  | 'operational_procedure' | 'work_instruction' | 'quality_form' | 'quality_record'
  // ISO 14001
  | 'environmental_procedure' | 'environmental_instruction' | 'environmental_emergency_plan'
  | 'environmental_license' | 'environmental_report' | 'aspects_impacts_inventory'
  | 'environmental_monitoring_plan'
  // ISO 45001
  | 'sso_procedure' | 'safe_work_instruction' | 'preliminary_risk_analysis'
  | 'sso_emergency_plan' | 'technical_report' | 'equipment_calibration'
  | 'prevention_program' | 'accident_investigation';

export interface EnvironmentalFields {
  environmental_aspect?: string;
  environmental_impact?: string;
  emergency_situation?: boolean;
  legal_requirement?: string;
  monitoring_frequency?: string;
  environmental_conditions?: string;
  waste_generation?: boolean;
  resource_consumption?: string;
}

export interface SafetyFields {
  hazard_related?: string;
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  safety_measures?: string[];
  ppe_required?: string[];
  nr_applicable?: string[];
  emergency_procedures?: string;
  training_requirements?: string[];
  certification_required?: boolean;
}

export interface DocumentTypeByStandard {
  id: string;
  standard: ISOStandard;
  category: string;
  document_type: string;
  description: string;
  required_fields: string[];
  template_id?: string;
  is_active: boolean;
  created_at: string;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  standard: ISOStandard;
  category: string;
  document_type: string;
  template_content: Record<string, any>;
  required_fields: string[];
  default_approvers: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SpecializedApprover {
  id: string;
  user_id: string;
  user_name: string;
  specialization: 'environmental' | 'safety' | 'quality' | 'sesmt' | 'legal';
  applicable_standards: ISOStandard[];
  department?: string;
  is_active: boolean;
  created_at: string;
}

export const DOCUMENT_CATEGORIES_BY_STANDARD: Record<ISOStandard, Array<{value: string, label: string}>> = {
  ISO_9001: [
    { value: 'procedures', label: 'Procedimentos' },
    { value: 'instructions', label: 'Instruções' },
    { value: 'forms', label: 'Formulários' },
    { value: 'records', label: 'Registros' }
  ],
  ISO_14001: [
    { value: 'procedures', label: 'Procedimentos Ambientais' },
    { value: 'instructions', label: 'Instruções Ambientais' },
    { value: 'emergency', label: 'Emergências Ambientais' },
    { value: 'licenses', label: 'Licenças e Autorizações' },
    { value: 'reports', label: 'Laudos e Relatórios' },
    { value: 'inventories', label: 'Inventários' },
    { value: 'monitoring', label: 'Monitoramento' }
  ],
  ISO_45001: [
    { value: 'procedures', label: 'Procedimentos de SSO' },
    { value: 'instructions', label: 'Instruções de Trabalho Seguro' },
    { value: 'analysis', label: 'Análises de Risco' },
    { value: 'emergency', label: 'Emergências e Evacuação' },
    { value: 'reports', label: 'Laudos Técnicos' },
    { value: 'certificates', label: 'Certificados' },
    { value: 'programs', label: 'Programas de Prevenção' },
    { value: 'investigations', label: 'Investigações' }
  ]
};

export const DOCUMENT_TYPES_BY_CATEGORY: Record<string, Array<{value: string, label: string, standards: ISOStandard[]}>> = {
  procedures: [
    { value: 'operational_procedure', label: 'Procedimento Operacional Padrão', standards: ['ISO_9001'] },
    { value: 'environmental_procedure', label: 'Procedimento Ambiental', standards: ['ISO_14001'] },
    { value: 'sso_procedure', label: 'Procedimento de SSO', standards: ['ISO_45001'] }
  ],
  instructions: [
    { value: 'work_instruction', label: 'Instrução de Trabalho', standards: ['ISO_9001'] },
    { value: 'environmental_instruction', label: 'Instrução Ambiental', standards: ['ISO_14001'] },
    { value: 'safe_work_instruction', label: 'Instrução de Trabalho Seguro', standards: ['ISO_45001'] }
  ],
  emergency: [
    { value: 'environmental_emergency_plan', label: 'Plano de Emergência Ambiental', standards: ['ISO_14001'] },
    { value: 'sso_emergency_plan', label: 'Plano de Emergência e Evacuação', standards: ['ISO_45001'] }
  ],
  analysis: [
    { value: 'preliminary_risk_analysis', label: 'Análise Preliminar de Risco (APR)', standards: ['ISO_45001'] }
  ],
  reports: [
    { value: 'environmental_report', label: 'Laudo/Relatório Ambiental', standards: ['ISO_14001'] },
    { value: 'technical_report', label: 'Laudo Técnico (LTCAT, PPRA, PCMSO)', standards: ['ISO_45001'] }
  ],
  forms: [
    { value: 'quality_form', label: 'Formulário de Qualidade', standards: ['ISO_9001'] }
  ],
  records: [
    { value: 'quality_record', label: 'Registro de Qualidade', standards: ['ISO_9001'] }
  ],
  licenses: [
    { value: 'environmental_license', label: 'Licença Ambiental', standards: ['ISO_14001'] }
  ],
  inventories: [
    { value: 'aspects_impacts_inventory', label: 'Inventário de Aspectos e Impactos', standards: ['ISO_14001'] }
  ],
  monitoring: [
    { value: 'environmental_monitoring_plan', label: 'Plano de Monitoramento Ambiental', standards: ['ISO_14001'] }
  ],
  certificates: [
    { value: 'equipment_calibration', label: 'Certificado de Calibração de Equipamentos', standards: ['ISO_45001'] }
  ],
  programs: [
    { value: 'prevention_program', label: 'Programa de Prevenção', standards: ['ISO_45001'] }
  ],
  investigations: [
    { value: 'accident_investigation', label: 'Relatório de Investigação de Acidentes', standards: ['ISO_45001'] }
  ]
};
