
export type SwotFactorType = 'strength' | 'weakness' | 'opportunity' | 'threat';
export type SwotFactorPriority = 'low' | 'medium' | 'high';
export type SwotFactorStatus = 'active' | 'resolved' | 'archived';

export interface SwotFactor {
  id: string;
  type: SwotFactorType;
  description: string;
  aiSummary?: string;
  priority: SwotFactorPriority;
  status: SwotFactorStatus;
  responsibleId?: string;
  relatedNonConformityIds?: string[];
  relatedRiskOpportunityIds?: string[];
  relatedReviewIds?: string[];
  actionPlan?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SwotAnalysis {
  id: string;
  title: string;
  department?: string;
  scope: string;
  date: string;
  participantIds: string[];
  strengths: SwotFactor[];
  weaknesses: SwotFactor[];
  opportunities: SwotFactor[];
  threats: SwotFactor[];
  conclusion: string;
  status: 'draft' | 'inProgress' | 'completed';
  createdAt: string;
  updatedAt: string;
}
