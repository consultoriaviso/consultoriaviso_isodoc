
export type ReviewStatus = 'Planned' | 'InProgress' | 'Completed' | 'Cancelled';
export type ResourceAdequacyRating = 'Adequate' | 'Insufficient';
export type ActionEffectiveness = 'Effective' | 'Ineffective';
export type Priority = 'High' | 'Medium' | 'Low';
export type ActionStatus = 'NotStarted' | 'InProgress' | 'Completed' | 'Overdue';
export type WorkflowStageStatus = 'Pending' | 'InProgress' | 'Completed' | 'AwaitingApproval';
export type NotificationType = 'NewTask' | 'DeadlineApproaching' | 'Overdue' | 'ReviewScheduled' | 'IndicatorOffTarget';
export type NotificationDelivery = 'System' | 'Email' | 'Both';
export type NotificationFrequency = 'Daily' | 'Weekly';
export type SystemStatus = 'Green' | 'Yellow' | 'Red';

export interface File {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export interface Signature {
  userId: string;
  signature: string;
  date: Date;
}

export interface ProcessPerformance {
  process: string;
  kpi: number;
  target: number;
}

export interface SupplierPerformance {
  supplierId: string;
  supplierName?: string;
  score: number;
}

export interface ResourceAdequacy {
  text: string;
  rating: ResourceAdequacyRating;
  calibrationStatus: string;
}

export interface RiskActionEffectiveness {
  riskId: string;
  riskDescription?: string;
  effectiveness: ActionEffectiveness;
}

export interface ImprovementOpportunity {
  id?: string;
  description: string;
  priority: Priority;
  aiSuggested: boolean;
}

export interface Action {
  id: string;
  description: string;
  responsible: User;
  deadline: Date;
  resources: string;
  effectivenessIndicator: string;
  priority: Priority;
  status: ActionStatus;
  evidence: File[];
}

export interface PreviousActionStatus {
  text: string;
  attachments: File[];
  aiSummary: string;
}

export interface Context {
  internalIssues: string;
  externalIssues: string;
  attachments: File[];
  aiSummary: string;
}

export interface CustomerFeedback {
  score: number;
  comments: string;
  aiSentiment: string;
}

export interface ProductConformity {
  score: number;
  comments: string;
}

export interface MonitoringResults {
  data: number;
  chart: File | null;
}

export interface Alert {
  message: string;
  type: 'Deadline' | 'Indicator' | 'Scheduled';
  date: Date;
}

export interface ReviewStage {
  name: string;
  responsible: User | null;
  deadline: Date | null;
  approvalRequired: boolean;
  status: WorkflowStageStatus;
  comments: string;
}

export interface Milestone {
  milestone: string;
  date: Date;
}

export interface Workflow {
  reviewId: string;
  stages: ReviewStage[];
  timeline: Milestone[];
}

export interface ManagementReview {
  id: string;
  date: Date;
  participants: User[];
  previousActionsStatus: PreviousActionStatus;
  context: Context;
  customerFeedback: CustomerFeedback;
  processPerformance: ProcessPerformance[];
  productConformity: ProductConformity;
  nonConformities: string[];
  monitoringResults: MonitoringResults;
  auditResults: string[];
  supplierPerformance: SupplierPerformance[];
  resourceAdequacy: ResourceAdequacy;
  riskActionsEffectiveness: RiskActionEffectiveness[];
  qualityPolicyReview: string;
  qualityObjectivesReview: string;
  improvementOpportunities: ImprovementOpportunity[];
  decisions: string;
  actions: Action[];
  signatures: Signature[];
  status: ReviewStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DashboardStats {
  totalReviewsThisYear: number;
  pendingActions: number;
  onTimeCompletionPercentage: number;
  avgResolutionTimeDays: number;
}

export interface ReviewFilters {
  periodStart?: Date;
  periodEnd?: Date;
  status?: ReviewStatus;
  responsible?: string;
  actionStatus?: ActionStatus;
  priority?: Priority;
}
