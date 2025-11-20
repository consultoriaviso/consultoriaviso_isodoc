
import { User } from "./auth";

// ISO Standard types for calibration
export type ISOStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';

// Equipment category types expanded for multi-standard
export type EquipmentCategory = 
  // ISO 9001 categories (existing)
  | "Mechanical" | "Electrical" | "Thermal" | "Other"
  // ISO 14001 categories (environmental)
  | "Environmental_pH" | "Environmental_Gas" | "Environmental_Flow" 
  | "Environmental_Noise" | "Environmental_Air_Quality" | "Environmental_Sampling" 
  | "Environmental_Waste"
  // ISO 45001 categories (safety)
  | "Safety_Noise" | "Safety_Illuminance" | "Safety_Gas" 
  | "Safety_Vibration" | "Safety_Radiation" | "Safety_PPE" | "Safety_Ergonomic";

// Criticality levels by standard
export type CriticalityLevel = "low" | "medium" | "high" | "critical";

export interface CriticalityByStandard {
  ISO_9001?: CriticalityLevel;
  ISO_14001?: CriticalityLevel;
  ISO_45001?: CriticalityLevel;
}

// Environmental fields for ISO 14001
export interface EnvironmentalEquipmentFields {
  environmental_aspect_monitored?: string;
  environmental_parameter?: string;
  related_license?: string;
  legal_limit_monitored?: string;
  monitoring_point?: string;
  analysis_method?: string;
}

// Safety fields for ISO 45001
export interface SafetyEquipmentFields {
  hazard_monitored?: string;
  applicable_nr?: string;
  tolerance_limit?: string;
  exposed_function?: string;
  monitoring_area?: string;
  exposure_type?: string;
}

// Environmental conditions for calibrations
export interface EnvironmentalConditions {
  ambient_temperature?: string;
  relative_humidity?: string;
  atmospheric_pressure?: string;
  sample_conditions?: string;
  environmental_variables?: string;
}

// Safety conditions for calibrations
export interface SafetyConditions {
  exposure_time?: string;
  environmental_noise?: string;
  lighting_conditions?: string;
  work_position?: string;
  protection_used?: string;
}

// Calibration Standard reference
export interface CalibrationStandard {
  id: string;
  standard_name: string;
  applicable_standard: ISOStandard;
  category: string;
  description?: string;
  traceability_chain?: string;
  certification_body?: string;
  validity_period: number;
  created_at: string;
}

// Calibration frequency by standard and category
export interface CalibrationFrequency {
  id: string;
  equipment_category: EquipmentCategory;
  applicable_standard: ISOStandard;
  frequency_days: number;
  legal_requirement?: string;
  notes?: string;
  created_at: string;
}

// Updated Equipment interface
export interface Equipment {
  id: string;
  name: string;
  serialNumber?: string;
  category?: EquipmentCategory;
  location?: string;
  measurementRange?: string;
  tolerance?: string;
  responsibleId?: string;
  responsible?: User;
  calibrationFrequency: number; // in days
  lastCalibrationDate?: string;
  nextCalibrationDate?: string;
  // New multi-standard fields
  applicable_standards: ISOStandard[];
  criticality_by_standard: CriticalityByStandard;
  environmental_fields?: EnvironmentalEquipmentFields;
  safety_fields?: SafetyEquipmentFields;
  createdAt: string;
}

// Updated Calibration interface
export interface Calibration {
  id: string;
  equipmentId: string;
  equipmentName?: string;
  responsibleId: string;
  responsible?: User;
  plannedDate: string;
  executionDate?: string;
  validationDate?: string;
  validationResponsibleId?: string;
  validationResponsible?: User;
  type: "Internal" | "External";
  referenceStandard?: string;
  result?: "Approved" | "Rejected";
  certificateUrl?: string;
  temperature?: string;
  humidity?: string;
  evidenceUrls?: string[];
  statusPostCalibration?: "ApprovedForUse" | "NeedsAdjustment" | "Discard";
  maintenanceNotes?: string;
  // New multi-standard fields
  applicable_standard: ISOStandard;
  environmental_conditions?: EnvironmentalConditions;
  safety_conditions?: SafetyConditions;
  legal_requirement_ref?: string;
  createdAt: string;
}

// Updated statistics interface
export interface CalibrationStats {
  totalEquipment: number;
  calibratedEquipment: number;
  pendingCalibration: number;
  lateCalibration: number;
  nextMonthCalibrations: number;
  // New stats by standard
  equipmentByStandard: Record<ISOStandard, number>;
  criticalEquipmentByStandard: Record<ISOStandard, number>;
  overdueByStandard: Record<ISOStandard, number>;
}

// Helper constants for categories by standard
export const EQUIPMENT_CATEGORIES_BY_STANDARD: Record<ISOStandard, EquipmentCategory[]> = {
  ISO_9001: ["Mechanical", "Electrical", "Thermal", "Other"],
  ISO_14001: [
    "Environmental_pH", "Environmental_Gas", "Environmental_Flow",
    "Environmental_Noise", "Environmental_Air_Quality", "Environmental_Sampling",
    "Environmental_Waste"
  ],
  ISO_45001: [
    "Safety_Noise", "Safety_Illuminance", "Safety_Gas",
    "Safety_Vibration", "Safety_Radiation", "Safety_PPE", "Safety_Ergonomic"
  ]
};

// Category labels in Portuguese
export const CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  // ISO 9001
  "Mechanical": "Mecânico",
  "Electrical": "Elétrico", 
  "Thermal": "Térmico",
  "Other": "Outro",
  // ISO 14001
  "Environmental_pH": "pH/Condutividade/Turbidez",
  "Environmental_Gas": "Analisadores de Gases",
  "Environmental_Flow": "Medidores de Vazão",
  "Environmental_Noise": "Medidores de Ruído Ambiental",
  "Environmental_Air_Quality": "Qualidade do Ar",
  "Environmental_Sampling": "Equipamentos de Amostragem",
  "Environmental_Waste": "Medição de Resíduos",
  // ISO 45001
  "Safety_Noise": "Dosímetros de Ruído",
  "Safety_Illuminance": "Medidores de Iluminância",
  "Safety_Gas": "Detectores de Gases Tóxicos",
  "Safety_Vibration": "Medidores de Vibração", 
  "Safety_Radiation": "Detectores de Radiação",
  "Safety_PPE": "Teste de EPIs",
  "Safety_Ergonomic": "Equipamentos Ergonômicos"
};

// Standard labels
export const STANDARD_LABELS: Record<ISOStandard, string> = {
  ISO_9001: "ISO 9001 - Qualidade",
  ISO_14001: "ISO 14001 - Ambiental", 
  ISO_45001: "ISO 45001 - SSO"
};

// Criticality labels
export const CRITICALITY_LABELS: Record<CriticalityLevel, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta", 
  critical: "Crítica"
};
