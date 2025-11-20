
export type IndicatorUnit = 
  | "percentage" 
  | "quantity" 
  | "time" 
  | "currency"
  // Unidades ambientais (ISO 14001)
  | "kwh" // kWh para energia
  | "m3" // m³ para água/gases
  | "kg" // kg para resíduos/materiais
  | "kg_co2" // kg CO₂ para emissões
  | "liters" // litros
  | "tons" // toneladas
  // Unidades SSO (ISO 45001)
  | "ltifr" // Lost Time Injury Frequency Rate
  | "trifr" // Total Recordable Injury Frequency Rate
  | "hours_without_accidents" // horas sem acidentes
  | "training_hours" // horas de treinamento
  | "incidents_per_month"; // incidentes por mês

export type IndicatorFrequency = "daily" | "weekly" | "monthly" | "quarterly" | "yearly";

export type IndicatorDataSource = "non-conformity" | "audit" | "document" | "manual" | "sensor" | "system";

export type IndicatorStatus = "conforme" | "alerta" | "nao_conforme";

export type IndicatorType = "process" | "outcome" | "leading" | "lagging";

export type StandardType = "ISO_9001" | "ISO_14001" | "ISO_45001";

export type IndicatorCategory = {
  ISO_9001: "customer_satisfaction" | "product_conformity" | "process_efficiency" | "supplier_performance" | "system_effectiveness";
  ISO_14001: "resource_consumption" | "emissions" | "waste_management" | "legal_compliance" | "environmental_performance";
  ISO_45001: "accidents_incidents" | "occupational_diseases" | "safety_training" | "legal_compliance_sso" | "hazard_control";
};

export interface Indicator {
  id: string;
  name: string;
  description?: string;
  process: string;
  target: number;
  unit: IndicatorUnit;
  frequency: IndicatorFrequency;
  dataSource: IndicatorDataSource;
  responsibleId: string;
  startDate: string;
  endDate: string;
  currentValue?: number;
  status?: IndicatorStatus;
  lastUpdatedAt?: string;
  createdAt?: string;
  
  // Novos campos multi-normas
  applicableStandards: StandardType[];
  indicatorCategory?: string;
  indicatorType: IndicatorType;
  regulatoryRequirement: boolean;
  environmentalAspect?: string;
  safetyHazard?: string;
  legalRequirementRef?: string;
  measurementMethod?: string;
  baselineValue?: number;
  higher_is_better?: boolean;
}

export interface IndicatorMeasurement {
  id: string;
  indicatorId: string;
  value: number;
  date: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}
