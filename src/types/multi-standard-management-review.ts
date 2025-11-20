
export type ISOStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';
export type SystemType = 'specific' | 'integrated';
export type SyncFrequency = 'realtime' | 'daily' | 'weekly' | 'manual';
export type IntegrationStatus = 'active' | 'archived';
export type ReviewStatus = 'Planned' | 'InProgress' | 'Completed' | 'Cancelled';

// Dados específicos ambientais (ISO 14001)
export interface EnvironmentalData {
  environmentalAspects: EnvironmentalAspect[];
  legalComplianceStatus: string;
  environmentalObjectivesProgress: Record<string, number>;
  environmentalIncidents: EnvironmentalIncident[];
  environmentalMonitoringData: MonitoringData[];
  emergencyPreparednessReview: string;
  stakeholderCommunications: string;
}

export interface EnvironmentalAspect {
  id: string;
  aspect: string;
  impact: string;
  significance: 'baixa' | 'media' | 'alta';
  controls: string[];
  effectiveness: 'eficaz' | 'ineficaz' | 'parcialmente_eficaz';
}

export interface EnvironmentalIncident {
  id: string;
  date: string;
  type: string;
  description: string;
  impact: string;
  corrective_actions: string[];
  status: 'aberto' | 'em_andamento' | 'fechado';
}

// Dados específicos de SSO (ISO 45001)
export interface SSOData {
  hazardIdentification: HazardIdentification[];
  riskAssessmentEffectiveness: string;
  ssoObjectivesProgress: Record<string, number>;
  accidentIncidentTrends: AccidentIncident[];
  workerParticipationFeedback: string;
  healthSurveillanceResults: string;
  emergencyResponseEffectiveness: string;
  competenceEvaluation: string;
}

export interface HazardIdentification {
  id: string;
  hazard: string;
  riskLevel: 'baixo' | 'medio' | 'alto' | 'critico';
  affectedWorkers: string[];
  controls: string[];
  effectiveness: 'eficaz' | 'ineficaz' | 'parcialmente_eficaz';
}

export interface AccidentIncident {
  id: string;
  date: string;
  type: 'acidente' | 'incidente' | 'quase_acidente';
  severity: 'leve' | 'moderada' | 'grave' | 'fatal';
  description: string;
  causes: string[];
  corrective_actions: string[];
  status: 'investigando' | 'implementando' | 'fechado';
}

// Configuração de integração
export interface IntegrationConfig {
  id: string;
  reviewId: string;
  moduleName: string;
  standard: ISOStandard;
  autoImport: boolean;
  lastSync?: Date;
  syncFrequency: SyncFrequency;
  integrationData: Record<string, any>;
}

// Dados de integração
export interface IntegrationData {
  id: string;
  reviewId: string;
  sourceModule: string;
  sourceStandard: ISOStandard;
  dataType: string;
  importedData: Record<string, any>;
  importTimestamp: Date;
  status: IntegrationStatus;
}

export interface MonitoringData {
  indicator: string;
  value: number;
  target: number;
  unit: string;
  trend: 'crescente' | 'decrescente' | 'estavel';
}

// Interfaces para compatibilidade com o sistema existente
export interface Participant {
  id: string;
  name: string;
  role: string;
}

export interface ActionStatus {
  text: string;
  attachments: any[];
  aiSummary: string;
}

export interface Context {
  internalIssues: string;
  externalIssues: string;
  attachments: any[];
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

export interface ResourceAdequacy {
  text: string;
  rating: 'Adequate' | 'Inadequate' | 'Needs Improvement';
  calibrationStatus: string;
}

// Interface expandida para análise crítica multi-norma
export interface MultiStandardManagementReview {
  id: string;
  date: Date;
  applicableStandards: ISOStandard[];
  systemType: SystemType;
  integrationSettings: Record<string, any>;
  
  // Dados específicos por norma
  environmentalData?: EnvironmentalData;
  ssoData?: SSOData;
  
  // Configurações de integração
  integrationConfigs: IntegrationConfig[];
  integrationData: IntegrationData[];
  
  // Campos contextualizados por norma
  contextByStandard: {
    [K in ISOStandard]?: {
      specificIssues: string;
      specificObjectives: string;
      specificPerformance: any[];
      specificDecisions: string;
    };
  };

  // Campos básicos compatíveis com o sistema existente
  participants: Participant[];
  previousActionsStatus: ActionStatus;
  context: Context;
  customerFeedback: CustomerFeedback;
  processPerformance: any[];
  productConformity: ProductConformity;
  nonConformities: any[];
  monitoringResults: { data: number; chart: any };
  auditResults: any[];
  supplierPerformance: any[];
  resourceAdequacy: ResourceAdequacy;
  riskActionsEffectiveness: any[];
  qualityPolicyReview: string;
  qualityObjectivesReview: string;
  improvementOpportunities: any[];
  decisions: string;
  actions: any[];
  signatures: any[];
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}
