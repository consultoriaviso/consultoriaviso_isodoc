
import { User } from "./auth";

export type MaintenancePeriodicityUnit = "Days" | "Months" | "Years";
export type MaintenanceItemType = "Equipment" | "Space";
export type ISOStandard = "ISO_9001" | "ISO_14001" | "ISO_45001";

// Criticality levels specific to each standard
export type QualityCriticality = "low" | "medium" | "high" | "critical";
export type EnvironmentalCriticality = "low" | "critical_environmental" | "critical_legal" | "critical_emergency";
export type SafetyCriticality = "low" | "critical_operational" | "critical_legal" | "critical_vital";

export type CriticalityByStandard = {
  ISO_9001?: QualityCriticality;
  ISO_14001?: EnvironmentalCriticality;
  ISO_45001?: SafetyCriticality;
};

// Equipment types by standard
export type QualityEquipmentType = "general" | "mechanical" | "electrical" | "thermal";
export type EnvironmentalEquipmentType = 
  | "environmental_treatment" 
  | "environmental_monitoring" 
  | "environmental_control" 
  | "environmental_collection" 
  | "waste_management" 
  | "energy_efficiency";
export type SafetyEquipmentType = 
  | "safety_ventilation" 
  | "safety_detection" 
  | "safety_fire" 
  | "safety_emergency" 
  | "safety_protection" 
  | "safety_lighting" 
  | "safety_ergonomic" 
  | "safety_rescue";

export type EquipmentType = QualityEquipmentType | EnvironmentalEquipmentType | SafetyEquipmentType;

// Environmental specific fields for ISO 14001
export interface EnvironmentalMaintenanceFields {
  environmental_aspect?: string;
  potential_impact?: string;
  affected_license?: string;
  legal_requirement?: string;
  waste_generated?: string;
  contingency_measures?: string;
}

// Safety specific fields for ISO 45001
export interface SafetyMaintenanceFields {
  related_hazard?: string;
  maintenance_risk?: string;
  applicable_nr?: string;
  required_ppe?: string[];
  safety_procedure?: string;
  work_permit_required?: boolean;
}

// Operational controls
export interface OperationalControl {
  id: string;
  control_type: "safety" | "environmental" | "legal";
  control_description: string;
  responsible_person?: string;
  compliance_status: "pending" | "compliant" | "non_compliant";
  verification_date?: string;
  notes?: string;
}

// Material management
export interface MaintenanceMaterial {
  id: string;
  material_name: string;
  material_type: "hazardous" | "safety_critical" | "environmental" | "standard";
  applicable_standard: ISOStandard;
  handling_requirements?: string;
  disposal_requirements?: string;
  safety_data_sheet_url?: string;
}

export interface EquipmentChecklist {
  id: string;
  task: string;
  required: boolean;
}

// Base maintenance item with multi-standard support
export interface MaintenanceItem {
  id: string;
  name: string;
  type: MaintenanceItemType;
  department?: string;
  location?: string;
  responsibleId?: string;
  responsible?: User;
  responsibleUserIds?: string[];
  responsibleNames?: string[];
  lastMaintenanceDate?: string;
  nextMaintenanceDate: string;
  maintenanceFrequency?: number; // in days
  status: "Active" | "UnderMaintenance" | "Obsolete";
  periodicity?: {
    value: number;
    unit: MaintenancePeriodicityUnit;
  };
  checklists?: EquipmentChecklist[];
  preventiveDescription?: string;
  aiSummary?: string;
  createdAt: string;
  updatedAt?: string;
  
  // Multi-standard fields
  applicable_standards: ISOStandard[];
  criticality_by_standard: CriticalityByStandard;
  equipment_type: EquipmentType;
  legal_requirement_ref?: string;
  environmental_fields?: EnvironmentalMaintenanceFields;
  safety_fields?: SafetyMaintenanceFields;
}

// Equipment specific properties
export interface Equipment extends MaintenanceItem {
  type: "Equipment";
  serialNumber?: string;
  brand?: string;
  model?: string;
  manufactureYear?: number;
  materials?: MaintenanceMaterial[];
}

// Physical space specific properties
export interface Space extends MaintenanceItem {
  type: "Space";
  area?: number; // in square meters
  floor?: string;
  constructionYear?: number;
  constructionType?: string; // e.g., "Commercial", "Industrial", "Residential"
  materials?: string[];
}

// Maintenance records with multi-standard support
export interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  equipmentName?: string;
  type: "Preventive" | "Corrective";
  description: string;
  aiAnalysis?: string;
  responsibleId: string;
  responsibleName?: string;
  startDate: string;
  completedDate?: string;
  dueDate: string;
  status: "Planned" | "InProgress" | "Completed" | "Cancelled";
  checklistResults: Array<{
    checklistId: string;
    completed: boolean;
    notes?: string;
  }>;
  evidenceUrls?: string[];
  
  // Multi-standard fields
  applicable_standard: ISOStandard;
  environmental_conditions?: EnvironmentalMaintenanceFields;
  safety_conditions?: SafetyMaintenanceFields;
  legal_compliance_notes?: string;
  operational_controls?: OperationalControl[];
}

export interface MaintenanceStats {
  totalEquipment: number;
  totalSpaces: number;
  scheduledMaintenances: number;
  completedMaintenances: number;
  criticalIssues: number;
  upcomingMaintenances: number;
  
  // Multi-standard stats
  equipmentByStandard: Record<ISOStandard, number>;
  criticalEquipmentByStandard: Record<ISOStandard, number>;
  overdueByStandard: Record<ISOStandard, number>;
}

export interface MaintenanceHistory {
  id: string;
  maintenanceId: string;
  date: string;
  status: string;
  notes?: string;
  performedBy?: string;
  createdAt: string;
}

// Labels for UI display
export const STANDARD_LABELS: Record<ISOStandard, string> = {
  ISO_9001: "Gestão da Qualidade",
  ISO_14001: "Gestão Ambiental", 
  ISO_45001: "Segurança e Saúde Ocupacional"
};

export const EQUIPMENT_TYPE_LABELS: Record<EquipmentType, string> = {
  // Quality equipment
  general: "Geral",
  mechanical: "Mecânico",
  electrical: "Elétrico", 
  thermal: "Térmico",
  
  // Environmental equipment
  environmental_treatment: "Estação de Tratamento",
  environmental_monitoring: "Monitoramento Ambiental",
  environmental_control: "Controle de Emissões",
  environmental_collection: "Coleta e Contenção",
  waste_management: "Gestão de Resíduos",
  energy_efficiency: "Eficiência Energética",
  
  // Safety equipment
  safety_ventilation: "Ventilação/Exaustão",
  safety_detection: "Detecção de Gases",
  safety_fire: "Combate a Incêndio",
  safety_emergency: "Emergência/Resgate",
  safety_protection: "Proteção Coletiva",
  safety_lighting: "Iluminação de Emergência",
  safety_ergonomic: "Ergonômico",
  safety_rescue: "Resgate/Salvamento"
};

export const CRITICALITY_LABELS = {
  // Quality
  low: "Baixa",
  medium: "Média", 
  high: "Alta",
  critical: "Crítica",
  
  // Environmental
  critical_environmental: "Crítico Ambiental",
  critical_legal: "Crítico Legal",
  critical_emergency: "Crítico Emergencial",
  
  // Safety
  critical_operational: "Crítico Operacional",
  critical_vital: "Crítico Vital"
};

// Equipment categories by standard
export const EQUIPMENT_CATEGORIES_BY_STANDARD: Record<ISOStandard, EquipmentType[]> = {
  ISO_9001: ["general", "mechanical", "electrical", "thermal"],
  ISO_14001: [
    "environmental_treatment",
    "environmental_monitoring", 
    "environmental_control",
    "environmental_collection",
    "waste_management",
    "energy_efficiency"
  ],
  ISO_45001: [
    "safety_ventilation",
    "safety_detection",
    "safety_fire", 
    "safety_emergency",
    "safety_protection",
    "safety_lighting",
    "safety_ergonomic",
    "safety_rescue"
  ]
};
