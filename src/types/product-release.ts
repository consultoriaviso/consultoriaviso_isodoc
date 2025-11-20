
// Define the types for product release functionality

export interface ProductRelease {
  id: string;
  code: string; // Add code property
  requirementId: string;
  processId: string;
  title: string;
  description: string;
  responsibleId: string;
  aiSummary?: string;
  productService: string;
  acceptanceCriteria: string;
  verificationResults: VerificationResults;
  releaseDate?: string; // Add releaseDate property
  status: ReleaseStatus;
  equipmentIds: string[];
  relatedNCs: string[]; // Add relatedNCs property
  documents: string[];
  createdAt: string;
  updatedAt: string;
}

export type ReleaseStatus = 
  | "Draft" 
  | "UnderVerification" 
  | "Released" 
  | "Rejected";

export interface VerificationResults {
  isCompliant: boolean | null;
  notes: string;
  evidence: string[];
}

export interface ProductReleaseFilters {
  status?: ReleaseStatus;
  productService?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  search?: string;
}
