
export type SatisfactionStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';

export type SurveyType = 
  | 'customer_satisfaction'
  | 'environmental_awareness'
  | 'community_impact'
  | 'safety_climate'
  | 'working_conditions'
  | 'environmental_communication'
  | 'safety_communication'
  | 'training_effectiveness'
  | 'safety_culture';

export type StakeholderCategory = 'internal' | 'external';

export type StakeholderType = 
  | 'customer'
  | 'employee'
  | 'community'
  | 'regulator'
  | 'supplier'
  | 'union'
  | 'ngo'
  | 'family';

export interface Stakeholder {
  id: string;
  name: string;
  category: StakeholderCategory;
  type: StakeholderType;
  applicable_standards: SatisfactionStandard[];
  contact_info: Record<string, any>;
  geographic_location?: string;
  department?: string;
  position?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SurveyQuestionTemplate {
  id: string;
  standard: SatisfactionStandard;
  survey_type: SurveyType;
  category: string;
  question_text: string;
  question_type: 'rating' | 'text' | 'multiple_choice' | 'yes_no';
  options: string[];
  weight: number;
  is_mandatory: boolean;
  order_index: number;
  created_at: string;
}

export interface SatisfactionKPI {
  id: string;
  name: string;
  description?: string;
  standard: SatisfactionStandard;
  kpi_type: 'environmental' | 'safety' | 'quality';
  calculation_method?: string;
  target_value?: number;
  current_value?: number;
  measurement_frequency: string;
  last_calculated_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MultiStandardSurvey {
  id: string;
  title: string;
  description?: string;
  applicable_standards: SatisfactionStandard[];
  survey_type: SurveyType;
  stakeholder_categories: {
    internal: string[];
    external: string[];
  };
  environmental_fields: Record<string, any>;
  safety_fields: Record<string, any>;
  geographic_areas?: string[];
  work_positions?: string[];
  worker_categories?: string[];
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  created_by: string;
  created_at: string;
  updated_at: string;
  sent_at?: string;
  expires_at?: string;
  response_deadline?: string;
  email_config: Record<string, any>;
  target_clients: any[];
  total_sent: number;
  total_responses: number;
}

export interface MultiStandardResponse {
  id: string;
  survey_id: string;
  client_id?: string;
  client_email: string;
  client_name: string;
  stakeholder_type: StakeholderType;
  responses: Record<string, any>;
  response_context: Record<string, any>;
  environmental_assessment: Record<string, any>;
  safety_assessment: Record<string, any>;
  overall_satisfaction?: number;
  additional_comments?: string;
  ai_analysis?: string;
  response_token: string;
  ip_address?: string;
  user_agent?: string;
  submitted_at: string;
}

export const SATISFACTION_STANDARD_LABELS: Record<SatisfactionStandard, string> = {
  'ISO_9001': 'ISO 9001 - Qualidade',
  'ISO_14001': 'ISO 14001 - Ambiental',
  'ISO_45001': 'ISO 45001 - SSO'
};

export const SURVEY_TYPE_LABELS: Record<SurveyType, string> = {
  'customer_satisfaction': 'Satisfação do Cliente',
  'environmental_awareness': 'Consciência Ambiental',
  'community_impact': 'Impacto na Comunidade',
  'safety_climate': 'Clima de Segurança',
  'working_conditions': 'Condições de Trabalho',
  'environmental_communication': 'Comunicação Ambiental',
  'safety_communication': 'Comunicação de Segurança',
  'training_effectiveness': 'Eficácia de Treinamentos',
  'safety_culture': 'Cultura de Segurança'
};

export const STAKEHOLDER_TYPE_LABELS: Record<StakeholderType, string> = {
  'customer': 'Cliente',
  'employee': 'Colaborador',
  'community': 'Comunidade',
  'regulator': 'Órgão Regulador',
  'supplier': 'Fornecedor',
  'union': 'Sindicato',
  'ngo': 'ONG',
  'family': 'Familiares'
};

export const STAKEHOLDER_CATEGORY_LABELS: Record<StakeholderCategory, string> = {
  'internal': 'Interna',
  'external': 'Externa'
};
