export type ChangeStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';

export type ChangeType = 
  | 'processo_produtivo' 
  | 'organizacional' 
  | 'produto_servico' 
  | 'layout_instalacoes' 
  | 'introducao_quimicos'
  | 'tecnologia'
  | 'procedimento'
  | 'fornecedor';

export type SpecializationType = 'environmental' | 'safety' | 'quality' | 'hr';

export interface EnvironmentalAssessment {
  new_aspects?: string[];
  altered_aspects?: string[];
  significance_change?: boolean;
  legal_compliance?: string;
  lifecycle_impact?: string;
  emergency_situations?: string[];
  monitoring_requirements?: string;
}

export interface SafetyAssessment {
  new_hazards?: string[];
  altered_risks?: string[];
  exposed_people?: number;
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
  legal_compliance?: string;
  ppe_requirements?: string[];
  training_required?: boolean;
  emergency_procedures?: string;
}

export interface QualityAssessment {
  process_impact?: string;
  product_conformity?: string;
  customer_satisfaction?: string;
  competence_requirements?: string[];
  documentation_changes?: string[];
  monitoring_methods?: string;
}

export interface SpecializedApprover {
  id: string;
  user_id: string;
  user_name: string;
  specialization: SpecializationType;
  applicable_standards: ChangeStandard[];
  approved?: boolean;
  approval_date?: string;
  comments?: string;
}

export interface ChangeTypeTemplate {
  id: string;
  template_name: string;
  applicable_standards: ChangeStandard[];
  required_fields: string[];
  approval_workflow: {
    steps: string[];
  };
  assessment_criteria: {
    environmental?: string[];
    safety?: string[];
    quality?: string[];
  };
}

export interface EvidenceItem {
  id: string;
  description: string;
  file_url?: string;
  uploaded_at: string;
  uploaded_by: string;
}

export interface MultiStandardChangeRequest {
  id: string;
  code: string;
  title: string;
  proposer_id: string;
  proposer_name?: string;
  created_date: string;
  description: string;
  ai_summary?: string;
  reason: string;
  intended_outcome: string;
  estimated_time_value: number;
  estimated_time_unit: 'Days' | 'Weeks' | 'Months';
  resources?: string;
  estimated_costs?: number;
  stakeholders_impact?: string;
  operational_impact?: string;
  risks?: string[];
  action_plan?: string;
  status: 'Draft' | 'Pending' | 'InProgress' | 'Approved' | 'Implemented' | 'Rejected';
  approval_date?: string;
  implementation_date?: string;
  closure_actions_implemented?: boolean;
  closure_difficulties?: boolean;
  closure_details?: string;
  related_ncs?: string[];
  attachments?: any[];
  history: any[];
  created_at: string;
  updated_at: string;
  
  // Novos campos multi-normas
  applicable_standards: ChangeStandard[];
  change_type: ChangeType;
  environmental_assessment?: EnvironmentalAssessment;
  safety_assessment?: SafetyAssessment;
  quality_assessment?: QualityAssessment;
  specialized_approvers: SpecializedApprover[];
  template_type: string;
  traceability?: string;
  evidences?: EvidenceItem[];
}

export interface ChangeFilters {
  searchTerm?: string;
  status?: string;
  applicable_standards?: ChangeStandard[];
  change_type?: ChangeType;
  created_date_start?: string;
  created_date_end?: string;
  proposer_id?: string;
}
