
export type RiskOpportunityType = 'risco' | 'oportunidade';

export type RiskOpportunityPriority = 'baixa' | 'media' | 'alta';

export type RiskOpportunityStatus = 'aberto' | 'em_andamento' | 'resolvido';

export interface RiskOpportunity {
  id: string;
  type: RiskOpportunityType;
  description: string;
  context?: string;
  priority: RiskOpportunityPriority;
  probability: number;
  impact: number;
  responsible_id: string;
  proposed_action?: string;
  deadline?: string | Date;
  document_ids?: string[];
  non_conformity_id?: string;
  indicator_id?: string;
  status: RiskOpportunityStatus;
  created_at: string;
  updated_at: string;
  // New multi-standard fields
  applicable_standards?: import('./multi-standard').ISOStandard[];
  system_type?: import('./multi-standard').SystemType;
  category_iso_9001?: string;
  category_iso_14001?: string;
  category_iso_45001?: string;
  specific_fields?: import('./multi-standard').StandardSpecificFields;
}

// ISO 9001:2015 Risk Matrix Score categories
export enum RiskScoreCategory {
  Low = 'low',      // 1-6
  Medium = 'medium', // 7-15
  High = 'high'     // 16-25
}

// Analysis data structure (for extended functionality)
export interface RiskAnalysis {
  id: string;
  risk_opportunity_id: string;
  swot_factors?: string;
  potential_consequences?: string;
  related_processes?: string;
  risk_score: number;
  risk_category: RiskScoreCategory;
  created_at: string;
  updated_at: string;
}

// Action plan data structure (for extended functionality)
export interface ActionPlan {
  id: string;
  risk_opportunity_id: string;
  mitigation_actions?: string;
  measurable_goals?: string;
  required_resources?: string;
  verification_method?: string;
  review_frequency: 'mensal' | 'trimestral' | 'semestral' | 'anual';
  created_at: string;
  updated_at: string;
}

// Risk history for traceability
export interface RiskHistory {
  id: string;
  risk_opportunity_id: string;
  changed_by: string;
  change_description: string;
  previous_status?: RiskOpportunityStatus;
  new_status?: RiskOpportunityStatus;
  created_at: string;
}
