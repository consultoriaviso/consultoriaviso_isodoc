
import { Json } from "@/integrations/supabase/types";

export type SupplierType = 'RawMaterial' | 'Service' | 'FinishedProduct' | 'Other';
export type SupplierStatus = 'UnderEvaluation' | 'Approved' | 'Conditional' | 'Rejected' | 'Suspended';
export type EvaluationMethod = 'Documentary' | 'SiteVisit' | 'SampleTest';
export type EvaluationStatus = 'Approved' | 'Conditional' | 'Rejected';

// Database enum types (used for mapping)
export type DatabaseEvaluationMethod = 'Test' | 'Practical' | 'Indicator';

export interface EvaluationCriterion {
  criterion: string;
  weight: number;
}

export interface EvaluationScore {
  criterion: string;
  score: number;
}

export interface Supplier {
  id: string;
  name: string;
  tax_id: string;
  type: SupplierType;
  email: string | null;
  phone: string | null;
  responsible: string | null;
  location: string | null;
  document_urls: string[] | null;
  evaluation_criteria: EvaluationCriterion[];
  status: SupplierStatus;
  last_evaluation_date: string | null;
  next_evaluation_date: string | null;
  evaluation_frequency: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface SupplierEvaluation {
  id: string;
  supplier_id: string;
  date: string;
  method: EvaluationMethod;
  scores: EvaluationScore[];
  final_score: number;
  evidence_urls: string[] | null;
  status: EvaluationStatus;
  responsible_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupplierPerformance {
  id: string;
  supplier_id: string;
  delivery_date: string;
  product_service: string;
  quantity: number;
  compliant: boolean;
  non_conformity_id: string | null;
  comments: string | null;
  created_at: string;
  created_by: string | null;
}

// Map database evaluation method to application evaluation method
export function mapDatabaseMethodToAppMethod(dbMethod: DatabaseEvaluationMethod): EvaluationMethod {
  switch (dbMethod) {
    case "Test": return "Documentary";
    case "Practical": return "SiteVisit";
    case "Indicator": return "SampleTest";
    default:
      // TypeScript should prevent this case due to the enum type
      return "Documentary";
  }
}

// Type adaptation utilities to convert from database types to our internal types
export const adaptSupplier = (data: any): Supplier => {
  return {
    ...data,
    evaluation_criteria: Array.isArray(data.evaluation_criteria) 
      ? data.evaluation_criteria 
      : (typeof data.evaluation_criteria === 'object' && data.evaluation_criteria !== null)
        ? Object.values(data.evaluation_criteria) 
        : []
  };
};

export const adaptSupplierEvaluation = (data: any): SupplierEvaluation => {
  // Map the database method to the application method
  const method = data.method ? mapDatabaseMethodToAppMethod(data.method) : "Documentary";
  
  return {
    ...data,
    method,
    scores: Array.isArray(data.scores) 
      ? data.scores 
      : (typeof data.scores === 'object' && data.scores !== null)
        ? Object.values(data.scores) 
        : []
  };
};
