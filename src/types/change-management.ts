
import { User } from "./auth";

export type ChangeTimeUnit = 'Days' | 'Weeks' | 'Months';
export type ChangeStatus = 'Draft' | 'Pending' | 'InProgress' | 'Approved' | 'Implemented' | 'Rejected';
export type ApproverRole = 'Admin' | 'CEO';

export interface ChangeApprover {
  user: User | string;
  userName?: string;
  role: ApproverRole;
  approved: boolean;
  date?: string | Date;
}

export interface ChangeClosure {
  actionsImplemented: boolean;
  difficulties: boolean;
  details?: string;
}

export interface ChangeHistoryEntry {
  date: Date | string;
  status: string;
  user: User | string;
  userName?: string;
  notes: string;
}

export interface ChangeRequest {
  id: string;
  code: string;
  title: string;
  proposer: User | string;
  proposerName?: string;
  createdDate: Date | string;
  description: string;
  aiSummary?: string;
  reason: string;
  intendedOutcome: string;
  estimatedTime: {
    value: number;
    unit: ChangeTimeUnit;
  };
  resources?: string;
  estimatedCosts?: number;
  stakeholdersImpact?: string;
  operationalImpact?: string;
  risks?: string[];
  actionPlan?: string;
  status: ChangeStatus;
  approvers: ChangeApprover[];
  approvalDate?: Date | string;
  implementationDate?: Date | string;
  closure?: ChangeClosure;
  relatedNCs?: string[];
  attachments?: any[];
  history: ChangeHistoryEntry[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ChangeFilters {
  searchTerm?: string;
  status?: ChangeStatus;
  createdDateStart?: Date | string;
  createdDateEnd?: Date | string;
  impactLevel?: string;
  responsibleId?: string;
  departmentId?: string;
}

// Risk matrix score categories aligned with ISO standards
export enum ChangePriority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High'
}

// Timeline state for visualization
export interface ChangeTimelineState {
  requestCreated: boolean;
  inReview: boolean;
  approved: boolean;
  implemented: boolean;
  rejected: boolean;
}
