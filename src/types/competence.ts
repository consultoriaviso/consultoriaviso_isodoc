
export type SkillLevel = 'Basic' | 'Intermediate' | 'Advanced';
export type CompetenceStatus = 'Competent' | 'Partial' | 'NotCompetent';
export type TrainingOrigin = 'NonConformity' | 'Audit' | 'Risks' | 'Indicators' | 'Calibration' | 'NewProfile' | 'Other';
export type TrainingActionType = 'InternalTraining' | 'ExternalTraining' | 'OnTheJob' | 'Certification';
export type TrainingStatus = 'Pending' | 'InProgress' | 'Completed';
export type EvaluationMethod = 'Test' | 'Practical' | 'Indicator';
export type EvaluationResult = 'Approved' | 'Rejected' | 'Retry';
export type EducationLevel = 
  'Ensino Fundamental Incompleto' | 
  'Ensino Fundamental Completo' | 
  'Ensino Médio Incompleto' | 
  'Ensino Médio Completo' | 
  'Ensino Técnico' | 
  'Ensino Superior Incompleto' | 
  'Ensino Superior Completo' | 
  'Pós-Graduação';

export type Standard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';
export type CompetenceCategory = 'technical' | 'regulatory' | 'awareness';
export type SkillCategory = 'operational' | 'awareness' | 'emergency' | 'legal';
export type TrainingCategory = 'operational' | 'awareness' | 'emergency' | 'legal';
export type AwarenessStatus = 'pending' | 'completed' | 'expired';
export type CertificationStatus = 'valid' | 'expired' | 'pending_renewal';
export type AwarenessMethod = 'presencial' | 'online' | 'material_entregue';
export type EvaluationResultAwareness = 'aprovado' | 'reprovado' | 'nao_aplicavel';

export interface Skill {
  id?: string;
  skillName: string;
  level: SkillLevel;
  standardSpecific?: Standard;
  skillCategory?: SkillCategory;
  requiresExternalCertification?: boolean;
}

export interface Certificate {
  id: string;
  name: string;
  type: 'education' | 'skill';
  fileUrl: string;
  uploadDate: Date;
  relatedSkill?: string;
  verificationStatus: 'Pendente' | 'Verificado' | 'Rejeitado';
}

export interface ExternalCertification {
  id: string;
  employeeId: string;
  certificationName: string;
  certificationNumber?: string;
  issuingBody: string;
  issueDate: Date;
  expiryDate?: Date;
  fileUrl?: string;
  status: CertificationStatus;
  relatedLegalRequirement?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AwarenessRecord {
  id: string;
  employeeId: string;
  standard: Standard;
  awarenessDate: Date;
  method: AwarenessMethod;
  conductedById?: string;
  conductedByName: string;
  durationHours?: number;
  materialsUsed?: string[];
  evidenceUrls?: string[];
  evaluationResult?: EvaluationResultAwareness;
  evaluationScore?: number;
  observations?: string;
  expiryDate?: Date;
  isValid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AwarenessContentStandard {
  id: string;
  standard: Standard;
  contentTitle: string;
  contentDescription: string;
  isMandatory: boolean;
  minimumDurationHours: number;
  validityPeriodMonths: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LegalTrainingRequirement {
  id: string;
  requirementName: string;
  legalReference: string;
  applicableFunctions: string[];
  recertificationPeriod: number;
  requiresExternalCertification: boolean;
  standard: Standard;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompetenceProfile {
  id: string;
  functionName: string;
  requiredSkills: Skill[];
  prerequisites?: {
    education?: string;
    experience?: string;
  };
  documentUrls?: string[];
  applicableStandards?: Standard[];
  competenceCategory?: CompetenceCategory;
  isMandatoryLegal?: boolean;
  recertificationPeriod?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Employee {
  id: string;
  name: string;
  functionId?: string;
  functionName?: string;
  currentSkills: Skill[];
  competenceStatus: CompetenceStatus;
  educationLevel?: EducationLevel;
  certificates?: Certificate[];
  externalCertifications?: ExternalCertification[];
  awareness9001Date?: Date;
  awareness14001Date?: Date;
  awareness45001Date?: Date;
  awareness9001Status?: AwarenessStatus;
  awareness14001Status?: AwarenessStatus;
  awareness45001Status?: AwarenessStatus;
  awarenessRecords?: AwarenessRecord[];
  history?: EmployeeHistory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface EmployeeHistory {
  id?: string;
  employeeId: string;
  actionDate: Date;
  actionType: string;
  actionResult?: string;
  createdAt: Date;
}

export interface TrainingPlan {
  id: string;
  origin: TrainingOrigin;
  originId?: string;
  targetSkill: string;
  actionType: TrainingActionType;
  employees: string[] | Employee[];
  responsibleId: string;
  responsibleName?: string;
  plannedDate?: Date | null;
  duration?: number;
  executionDate?: Date | null;
  materialsUrls?: string[];
  evidenceUrls?: string[];
  status: TrainingStatus;
  evaluationMethod?: EvaluationMethod;
  evaluationResult?: EvaluationResult;
  indicatorId?: string;
  validationResponsibleId?: string;
  validationResponsibleName?: string;
  closureDate?: Date | null;
  applicableStandard?: Standard;
  trainingCategory?: TrainingCategory;
  isAwarenessTraining?: boolean;
  legalRequirementId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AwarenessTraining {
  id: string;
  standard: Standard;
  title: string;
  description: string;
  content: string;
  duration: number; // em horas
  validityPeriod: number; // em meses
  isRequired: boolean;
  targetAudience: string[]; // funções que devem fazer
  createdAt: Date;
  updatedAt: Date;
}

export interface CompetenceReport {
  standard: Standard;
  totalEmployees: number;
  awarenessCompliant: number;
  trainingsPending: number;
  certificationsExpiring: number;
  compliancePercentage: number;
}

export interface AwarenessStats {
  standard: Standard;
  total: number;
  completed: number;
  pending: number;
  expired: number;
  expiringSoon: number;
}
