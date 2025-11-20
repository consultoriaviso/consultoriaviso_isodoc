export type NonConformityStatus = 'Aberta' | 'Encerrada' | 'Cancelada';

export type NonConformityStage = 1 | 2 | 3 | 4 | 5;

// Normas suportadas (poderia vir de um tipo global, mas define local para isolar dependências)
export type NonConformityStandard = 'ISO_9001' | 'ISO_14001' | 'ISO_45001';

// -----------------------------
// Categorias por norma (EXEMPLO)
// -----------------------------
export type NC9001Type = 'produto' | 'processo' | 'sistema';
export type NC14001Type = 
  | 'legal'
  | 'licenciamento'
  | 'operacional'
  | 'emergencial'
  | 'monitoramento'
  | 'residuos'
  | 'recursos';
export type NC45001Type =
  | 'acidente'
  | 'incidente'
  | 'comportamental'
  | 'equipamento'
  | 'procedural'
  | 'ergonomica';

// Severidade por norma
export type SeverityISO = 'critica' | 'maior' | 'menor' | 'observacao';

// Compartimento ambiental
export type CompartimentoAmbiental = 'ar' | 'agua' | 'solo' | 'ruido';

// Exposição SSO
export type TipoExposicao = 'fisica' | 'quimica' | 'biologica' | 'ergonomica' | 'acidentes';

// Gravidade lesão SSO
export type GravidadeLesao = 'sem_lesao' | 'leve' | 'grave' | 'fatal';

// Turnos SSO
export type TurnoOcorrencia = 'manha' | 'tarde' | 'noite' | 'madrugada';

// ------------------------------
// Campos específicos ambientais
// ------------------------------
export interface EnvironmentalFields {
  aspecto_relacionado?: string;
  impacto_real?: string;
  impacto_potencial?: string;
  requisito_legal_afetado?: string;
  licenca_impactada?: string;
  compartimento_afetado?: CompartimentoAmbiental;
  area_contaminada?: boolean;
  orgao_comunicado?: string;
  multa_aplicada?: number;
  custo_remediacao?: number;
  prazo_adequacao_legal?: string;
  medidas_contingencia?: string;
  monitoramento_adicional?: boolean;
}

// ------------------------------
// Campos específicos SSO
// ------------------------------
export interface SSOFields {
  perigo_relacionado?: string;
  tipo_exposicao?: TipoExposicao;
  parte_corpo_afetada?: string;
  gravidade_lesao?: GravidadeLesao;
  tempo_afastamento?: number; // dias
  nr_relacionada?: string;
  funcao_trabalhador?: string;
  experiencia_trabalhador?: number; // anos
  turno_ocorrencia?: TurnoOcorrencia;
  testemunhas?: string;
  atendimento_medico?: boolean;
  cat_emitida?: boolean;
  investigacao_obrigatoria?: boolean;
  trabalho_suspenso?: boolean;
  area_interditada?: boolean;
}

// Tipo para origin_by_standard (origens específicas)
export type OriginByStandard = { [k in NonConformityStandard]?: string };

// ------------------------------
// Tipo base expandido
// ------------------------------
export interface NonConformity {
  id: string;
  code: string;
  title: string;
  description: string;
  problem_analysis?: string;
  status: NonConformityStatus;
  current_stage: NonConformityStage;
  origin_id?: string;
  origin_name?: string; // texto da origem
  emission_date: string;
  occurrence_date: string;
  due_date: string;
  created_by: string;
  identification_responsible: string;
  immediate_action_responsible?: string;
  cause_analysis_responsible?: string;
  corrective_action_responsible?: string;
  effectiveness_evaluation_responsible?: string;
  created_at: string;
  updated_at: string;
  type: string;
  area: string;
  followers?: string[];

  // Multi-norma
  applicable_standards?: NonConformityStandard[];
  type_by_standard?: {
    iso_9001?: NC9001Type,
    iso_14001?: NC14001Type,
    iso_45001?: NC45001Type,
  };
  severity_by_standard?: {
    iso_9001?: SeverityISO,
    iso_14001?: SeverityISO,
    iso_45001?: SeverityISO,
  };
  environmental_fields?: EnvironmentalFields;
  sso_fields?: SSOFields;
  legal_deadline?: string; // prazo legal
  origin_by_standard?: OriginByStandard;
}

// Adiciona tipagem de ORIGEM DE NÃO CONFORMIDADE (usada no banco)
export interface NonConformityOrigin {
  id: string;
  name: string;
  description?: string;
  active?: boolean;
  created_at?: string;
}

// Mantém os tipos de ação, análise, etc, iguais
export interface NonConformityImmediateAction {
  id: string;
  non_conformity_id: string;
  department_id?: string;
  department_name: string;
  action_description: string;
  responsible_id: string;
  deadline: string;
  conclusion_description?: string;
  conclusion_date?: string;
  is_completed: boolean;
}

export interface NonConformityCauseAnalysis {
  id: string;
  non_conformity_id: string;
  analysis_method: string;
  analysis_description: string;
}

export interface NonConformityCorrectiveAction {
  id: string;
  non_conformity_id: string;
  department_id?: string;
  department_name: string;
  action_description: string;
  responsible_id: string;
  deadline: string;
  conclusion_description?: string;
  conclusion_date?: string;
  is_completed: boolean;
  status?: string;
  resources?: string;
  evidence?: string;
}

export interface NonConformityEffectiveness {
  id: string;
  non_conformity_id: string;
  evaluation_description: string;
  responsible_id: string;
  conclusion_date: string;
  is_effective: boolean;
}

export interface NonConformityStatistics {
  total: number;
  open: number;
  closed: number;
  cancelled: number;
  by_stage: {
    identification: number;
    immediate_action: number;
    cause_analysis: number;
    corrective_action: number;
    effectiveness_evaluation: number;
  };
  by_origin: Record<string, number>;
  by_month: Record<string, number>;
}

export interface Department {
  id: string;
  name: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
}
