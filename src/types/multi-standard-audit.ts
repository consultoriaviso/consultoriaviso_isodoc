
export type ISOStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';
export type AuditType = 'internal' | 'external' | 'certification' | 'surveillance';
export type AuditStatus = 'planned' | 'in_progress' | 'completed' | 'cancelled';
export type AuditScope = 'full_system' | 'partial' | 'process_specific';
export type NonConformityLevel = 'major' | 'minor' | 'observation' | 'opportunity';

// Checklist específico por norma
export interface StandardChecklist {
  id: string;
  standard: ISOStandard;
  section: string;
  requirement: string;
  checkpoints: ChecklistItem[];
  isApplicable: boolean;
}

export interface ChecklistItem {
  id: string;
  description: string;
  evidence_required: string;
  status: 'conforming' | 'non_conforming' | 'not_applicable' | 'pending';
  notes: string;
  evidence_files: string[];
  auditor_comments: string;
}

// Dados específicos por norma
export interface ISO9001AuditData {
  customer_focus_review: string;
  process_performance_analysis: string;
  product_service_conformity: string;
  customer_satisfaction_trends: string;
  corrective_actions_effectiveness: string;
}

export interface ISO14001AuditData {
  environmental_aspects_review: string;
  legal_compliance_status: string;
  environmental_objectives_progress: string;
  emergency_procedures_test: string;
  waste_management_compliance: string;
  energy_consumption_analysis: string;
}

export interface ISO45001AuditData {
  hazard_identification_review: string;
  risk_assessment_effectiveness: string;
  worker_participation_evidence: string;
  incident_investigation_quality: string;
  safety_training_compliance: string;
  ppe_usage_monitoring: string;
}

// Programa anual de auditorias
export interface AuditProgram {
  id: string;
  year: number;
  applicable_standards: ISOStandard[];
  total_planned_audits: number;
  audit_schedule: AuditScheduleItem[];
  approved_by: string;
  approval_date: Date;
  created_at: Date;
  updated_at: Date;
}

export interface AuditScheduleItem {
  id: string;
  program_id: string;
  planned_date: Date;
  department: string;
  process: string;
  standards: ISOStandard[];
  lead_auditor: string;
  audit_team: string[];
  estimated_duration: number; // em horas
  status: 'scheduled' | 'completed' | 'rescheduled' | 'cancelled';
}

// Interface principal da auditoria multi-norma
export interface MultiStandardAudit {
  id: string;
  audit_number: string;
  audit_type: AuditType;
  applicable_standards: ISOStandard[];
  scope: AuditScope;
  
  // Planejamento
  planned_date: Date;
  actual_start_date?: Date;
  actual_end_date?: Date;
  duration_planned: number; // em horas
  duration_actual?: number;
  
  // Equipe
  lead_auditor: string;
  audit_team: string[];
  auditees: string[];
  
  // Escopo e objetivos
  audit_objectives: string;
  audit_criteria: string;
  processes_audited: string[];
  departments_audited: string[];
  
  // Dados específicos por norma
  iso9001_data?: ISO9001AuditData;
  iso14001_data?: ISO14001AuditData;
  iso45001_data?: ISO45001AuditData;
  
  // Checklists
  checklists: StandardChecklist[];
  
  // Resultados
  conformities_found: string[];
  non_conformities: AuditNonConformity[];
  opportunities_for_improvement: AuditOpportunity[];
  positive_findings: string[];
  
  // Follow-up de auditorias anteriores
  previous_audit_id?: string;
  previous_actions_status: PreviousActionStatus[];
  
  // Conclusões
  overall_conclusion: string;
  system_effectiveness_rating: 'excellent' | 'good' | 'satisfactory' | 'needs_improvement' | 'inadequate';
  recommendations: string[];
  
  // Documentação
  evidence_documents: string[];
  photos: string[];
  audit_report_path?: string;
  
  // Controle
  status: AuditStatus;
  created_at: Date;
  updated_at: Date;
  
  // Integração com outros módulos
  integration_data: {
    generated_nonconformities: string[]; // IDs das NCs geradas
    related_documents: string[]; // IDs dos documentos relacionados
    competence_validations: string[]; // IDs das validações de competência
  };
}

export interface AuditNonConformity {
  id: string;
  standard: ISOStandard;
  clause_reference: string;
  description: string;
  evidence: string;
  level: NonConformityLevel;
  responsible_person: string;
  correction_deadline: Date;
  corrective_action_deadline: Date;
  status: 'open' | 'in_progress' | 'closed' | 'verified';
  nc_module_id?: string; // Link para o módulo de NC
}

export interface AuditOpportunity {
  id: string;
  description: string;
  potential_benefit: string;
  recommended_action: string;
  priority: 'high' | 'medium' | 'low';
  responsible_person?: string;
  target_date?: Date;
}

export interface PreviousActionStatus {
  action_id: string;
  description: string;
  status: 'implemented' | 'partially_implemented' | 'not_implemented' | 'no_longer_applicable';
  verification_evidence: string;
  auditor_comments: string;
}

// Templates de auditoria por norma
export interface AuditTemplate {
  id: string;
  name: string;
  standard: ISOStandard;
  description: string;
  checklist_template: StandardChecklist[];
  typical_duration: number;
  recommended_team_size: number;
  created_at: Date;
}

// Analytics de auditoria
export interface AuditAnalytics {
  total_audits_year: number;
  audits_by_standard: Record<ISOStandard, number>;
  average_nc_per_audit: number;
  most_common_nc_clauses: Array<{
    clause: string;
    standard: ISOStandard;
    count: number;
  }>;
  audit_effectiveness_trend: Array<{
    month: string;
    effectiveness_score: number;
  }>;
  overdue_actions_count: number;
}
