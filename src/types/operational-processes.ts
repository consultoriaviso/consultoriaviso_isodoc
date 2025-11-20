
import { User } from "./auth";

export interface ProcessOwner {
  id: string;
  name: string;
  email: string;
  role: string;
  username?: string;
  active?: boolean;
}

export type ProcessStatus = "active" | "draft" | "archived";
export type ISOStandard = "ISO_9001" | "ISO_14001" | "ISO_45001";
export type RiskLevel = "low" | "medium" | "high";
export type CompetencyLevel = "basic" | "intermediate" | "advanced" | "expert";
export type CompetencyType = "technical" | "behavioral" | "regulatory";
export type IntegrationType = "risks" | "non_conformities" | "indicators" | "documents" | "suppliers" | "audits";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "skipped";

export interface ProcessRiskAssessment {
  id: string;
  process_id: string;
  standard: ISOStandard;
  risk_type: string;
  risk_description: string;
  probability: number;
  impact: number;
  risk_level: RiskLevel;
  control_measures?: string;
  responsible_id?: string;
  review_date?: string;
  status: "active" | "mitigated" | "transferred" | "accepted";
  created_at: string;
  updated_at: string;
}

export interface ProcessEnvironmentalAspect {
  id: string;
  process_id: string;
  aspect_name: string;
  environmental_impact: string;
  significance_level: "low" | "medium" | "high";
  legal_requirement?: string;
  control_measures?: string;
  monitoring_method?: string;
  responsible_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProcessSafetyHazard {
  id: string;
  process_id: string;
  hazard_type: string;
  hazard_description: string;
  exposed_workers?: string;
  severity: number;
  likelihood: number;
  risk_rating: RiskLevel;
  control_measures?: string;
  ppe_required?: string;
  training_required: boolean;
  responsible_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProcessCompetency {
  id: string;
  process_id: string;
  competency_name: string;
  competency_type: CompetencyType;
  required_level: CompetencyLevel;
  certification_required: boolean;
  training_hours?: number;
  renewal_period?: number;
  applicable_standards: ISOStandard[];
  created_at: string;
  updated_at: string;
}

export interface ProcessIntegrationPoint {
  id: string;
  process_id: string;
  integration_type: IntegrationType;
  integration_config: Record<string, any>;
  auto_sync: boolean;
  sync_frequency?: string;
  last_sync_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ProcessApprovalWorkflow {
  id: string;
  process_id: string;
  workflow_step: number;
  approver_role: string;
  approver_id?: string;
  approval_status: ApprovalStatus;
  approval_date?: string;
  comments?: string;
  created_at: string;
  updated_at: string;
}

export interface Process {
  id: string;
  title: string;
  name: string;
  description: string;
  code: string;
  category: string;
  owner: string | User | ProcessOwner;
  ownerName?: string;
  responsible?: string;
  status: ProcessStatus;
  created_at: string;
  updated_at: string;
  createdAt?: string;
  updatedAt?: string;
  aiSummary?: string;
  // Campos ISO 9001
  objective?: string;
  scope?: string;
  inputs?: string[];
  outputs?: string[];
  activities?: string;
  controls?: string;
  metrics?: string;
  resources?: string;
  risks?: string[];
  opportunities?: string[];
  related_processes?: string[];
  related_documents?: string[];
  content?: string;
  // Campos ISO 14001
  environmental_aspects?: any[];
  environmental_impacts?: any[];
  // Campos ISO 45001
  safety_hazards?: any[];
  safety_risks?: any[];
  // Campos gerais multi-norma
  applicable_standards?: ISOStandard[];
  legal_requirements?: any[];
  stakeholders?: any[];
  process_map_data?: Record<string, any>;
  approval_workflow?: Record<string, any>;
  integration_points?: Record<string, any>;
  performance_indicators?: any[];
  competency_requirements?: any[];
  criticality_assessment?: Record<string, any>;
}

export interface OperationalProcess {
  id: string;
  title: string;
  name: string;
  description: string;
  code: string;
  category: string;
  owner: ProcessOwner;
  responsible?: string;
  status: ProcessStatus;
  created_at: string;
  updated_at: string;
  createdAt?: string;
  updatedAt?: string;
  aiSummary?: string;
}

export type ProcessExecution = {
  id: string;
  processId: string;
  processName: string;
  status: ExecutionStatus;
  responsible: string | User;
  plannedStartDate: string;
  plannedEndDate: string;
  startDate: string;
  endDate: string;
  notes: string;
  createdAt: string;
}

export interface ProcessFormValues {
  title: string;
  description: string;
  code: string;
  category: string;
  owner: string;
  responsible?: string;
  objective: string;
  scope: string;
  activities: string;
  controls: string;
  metrics: string;
}

export type ExecutionStatus = "in_progress" | "completed" | "cancelled" | "planned" | "delayed" | "failed";

export interface Execution {
  id: string;
  process_id: string;
  processId?: string;
  process_title: string;
  processName?: string;
  executed_by: string;
  responsible?: string;
  started_at: string;
  startDate?: string;
  completed_at?: string;
  endDate?: string;
  status: ExecutionStatus;
  notes?: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  createdAt?: string;
}

export interface ExecutionFilters {
  processId?: string;
  status?: "planned" | "in-progress" | "completed" | "cancelled" | "failed" | "delayed" | string;
}

export interface ProcessStats {
  totalProcesses: number;
  activeProcesses: number;
  completedExecutions: number;
  plannedExecutions: number;
  successRate: number;
}
