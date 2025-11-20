
export type ProcessStatus = "draft" | "active" | "archived" | "inactive";
export type ExecutionStatus = "planned" | "in-progress" | "completed" | "delayed" | "failed";

export interface Process {
  id: string;
  title: string;
  name?: string;
  code: string;
  description: string;
  category: string;
  responsible: string;
  owner?: any;
  status: ProcessStatus;
  created_at: string;
  updated_at: string;
  content?: string; 
  // ISO 9001 required fields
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
}

export interface Execution {
  id: string;
  process_id: string;
  process_title: string;
  executed_by: string;
  started_at: string;
  completed_at?: string;
  status: ExecutionStatus;
  notes?: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
}

export interface ProcessExecution {
  id: string;
  processId: string; // Made required
  process_id: string;
  process_title: string;
  processName: string; // Made required and will always be provided
  executed_by: string;
  responsible?: any;
  started_at: string;
  startDate?: string;
  completed_at?: string;
  endDate?: string;
  status: ExecutionStatus;
  notes?: string;
  results?: string;
  deviations?: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  createdAt?: string; // Added createdAt as optional
}

export interface ExecutionFilters {
  processId?: string;
  status?: ExecutionStatus | "all";
  date?: string;
}

export interface ProcessStats {
  totalProcesses: number;
  activeProcesses: number;
  completedExecutions: number;
  plannedExecutions: number;
  successRate: number;
}

// Interface for process KPIs
export interface ProcessKPI {
  id: string;
  processId: string;
  name: string;
  description: string;
  target: number;
  unit: string;
  frequency: string;
  currentValue?: number;
  status?: "conforme" | "alerta" | "nao_conforme";
  lastMeasuredAt?: string;
}

// Interface for process improvements (PDCA)
export interface ProcessImprovement {
  id: string;
  processId: string;
  title: string;
  description: string;
  type: "plan" | "do" | "check" | "act";
  status: "pending" | "in-progress" | "completed" | "verified";
  responsible: string;
  createdAt: string;
  completedAt?: string;
  verifiedAt?: string;
  results?: string;
}
