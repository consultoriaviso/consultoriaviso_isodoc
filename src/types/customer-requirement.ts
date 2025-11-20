
export type RequirementStatus = 'Draft' | 'UnderReview' | 'Approved' | 'Rejected' | 'Delivered';

export interface Feasibility {
  isFeasible: boolean | null;
  notes: string;
}

export interface CustomerRequirement {
  id: string;
  code: string;
  clientId: string;
  title: string;
  description: string;
  aiSummary?: string;
  proposerId: string;
  productService: string;
  requirements: string;
  deadline: string;
  feasibility: Feasibility;
  resources?: string;
  status: RequirementStatus;
  reviewDate?: string;
  reviewerId?: string;
  documents: string[];
  relatedRisks: string[];
  indicators: string[];
  createdAt: string;
  updatedAt: string;
}
