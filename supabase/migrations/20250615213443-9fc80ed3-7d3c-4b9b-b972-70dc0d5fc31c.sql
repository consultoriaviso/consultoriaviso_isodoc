
-- Expandir tabela de pesquisas para suporte multi-standard
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS applicable_standards TEXT[] DEFAULT ARRAY['ISO_9001'];
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS survey_type TEXT DEFAULT 'customer_satisfaction';
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS stakeholder_categories JSONB DEFAULT '{"internal": [], "external": []}';
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS environmental_fields JSONB DEFAULT '{}';
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS safety_fields JSONB DEFAULT '{}';
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS geographic_areas TEXT[];
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS work_positions TEXT[];
ALTER TABLE customer_satisfaction_surveys ADD COLUMN IF NOT EXISTS worker_categories TEXT[];

-- Expandir tabela de respostas para suporte multi-standard
ALTER TABLE customer_satisfaction_responses ADD COLUMN IF NOT EXISTS stakeholder_type TEXT DEFAULT 'external_customer';
ALTER TABLE customer_satisfaction_responses ADD COLUMN IF NOT EXISTS response_context JSONB DEFAULT '{}';
ALTER TABLE customer_satisfaction_responses ADD COLUMN IF NOT EXISTS environmental_assessment JSONB DEFAULT '{}';
ALTER TABLE customer_satisfaction_responses ADD COLUMN IF NOT EXISTS safety_assessment JSONB DEFAULT '{}';

-- Criar tabela de partes interessadas específicas
CREATE TABLE IF NOT EXISTS stakeholders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'internal' | 'external'
  type TEXT NOT NULL, -- 'customer' | 'employee' | 'community' | 'regulator' | 'supplier' | 'union' | 'ngo'
  applicable_standards TEXT[] DEFAULT ARRAY['ISO_9001'],
  contact_info JSONB DEFAULT '{}',
  geographic_location TEXT,
  department TEXT,
  position TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Criar tabela de templates de questionários por norma
CREATE TABLE IF NOT EXISTS survey_question_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  standard TEXT NOT NULL, -- 'ISO_9001' | 'ISO_14001' | 'ISO_45001'
  survey_type TEXT NOT NULL,
  category TEXT NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT DEFAULT 'rating', -- 'rating' | 'text' | 'multiple_choice' | 'yes_no'
  options JSONB DEFAULT '[]',
  weight INTEGER DEFAULT 1,
  is_mandatory BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Criar tabela de KPIs específicos por norma
CREATE TABLE IF NOT EXISTS satisfaction_kpis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  standard TEXT NOT NULL,
  kpi_type TEXT NOT NULL, -- 'environmental' | 'safety' | 'quality'
  calculation_method TEXT,
  target_value NUMERIC,
  current_value NUMERIC,
  measurement_frequency TEXT DEFAULT 'monthly',
  last_calculated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Inserir templates de perguntas para ISO 14001
INSERT INTO survey_question_templates (standard, survey_type, category, question_text, question_type, weight, order_index) VALUES
('ISO_14001', 'environmental_awareness', 'consciousness', 'Você conhece os aspectos ambientais da nossa organização?', 'rating', 3, 1),
('ISO_14001', 'environmental_awareness', 'consciousness', 'Como avalia as iniciativas ambientais da empresa?', 'rating', 4, 2),
('ISO_14001', 'environmental_awareness', 'engagement', 'Sente-se engajado nas práticas sustentáveis?', 'rating', 3, 3),
('ISO_14001', 'community_impact', 'noise_control', 'Como avalia o controle de ruído da empresa?', 'rating', 5, 1),
('ISO_14001', 'community_impact', 'environmental_comfort', 'Há odores ou desconfortos ambientais na região?', 'rating', 4, 2),
('ISO_14001', 'community_impact', 'preservation', 'A empresa contribui para a preservação ambiental local?', 'rating', 4, 3),
('ISO_14001', 'environmental_communication', 'transparency', 'Recebe informações adequadas sobre o desempenho ambiental?', 'rating', 3, 1),
('ISO_14001', 'environmental_communication', 'feedback', 'Tem canais disponíveis para sugestões ambientais?', 'rating', 2, 2);

-- Inserir templates de perguntas para ISO 45001
INSERT INTO survey_question_templates (standard, survey_type, category, question_text, question_type, weight, order_index) VALUES
('ISO_45001', 'safety_climate', 'safety_perception', 'Sente-se seguro no ambiente de trabalho?', 'rating', 5, 1),
('ISO_45001', 'safety_climate', 'risk_control', 'Os riscos são adequadamente controlados?', 'rating', 5, 2),
('ISO_45001', 'safety_climate', 'equipment_trust', 'Confia nos equipamentos de proteção fornecidos?', 'rating', 4, 3),
('ISO_45001', 'working_conditions', 'ergonomics', 'Como avalia a ergonomia do seu posto de trabalho?', 'rating', 4, 1),
('ISO_45001', 'working_conditions', 'work_schedule', 'A jornada de trabalho é adequada?', 'rating', 3, 2),
('ISO_45001', 'working_conditions', 'environment', 'O ambiente de trabalho é confortável?', 'rating', 3, 3),
('ISO_45001', 'safety_communication', 'information', 'Recebe informações adequadas sobre segurança?', 'rating', 3, 1),
('ISO_45001', 'safety_communication', 'reporting', 'Pode reportar perigos livremente?', 'rating', 4, 2),
('ISO_45001', 'training_effectiveness', 'training_quality', 'Os treinamentos de segurança são eficazes?', 'rating', 4, 1),
('ISO_45001', 'training_effectiveness', 'emergency_prep', 'Sente-se preparado para emergências?', 'rating', 5, 2),
('ISO_45001', 'safety_culture', 'leadership', 'A liderança demonstra comprometimento com a segurança?', 'rating', 4, 1),
('ISO_45001', 'safety_culture', 'incident_investigation', 'Acidentes são investigados adequadamente?', 'rating', 4, 2);

-- Inserir KPIs específicos para ISO 14001
INSERT INTO satisfaction_kpis (name, description, standard, kpi_type, calculation_method, target_value) VALUES
('Índice de Satisfação Ambiental (ISA)', 'Satisfação geral com desempenho ambiental', 'ISO_14001', 'environmental', 'Média ponderada das avaliações ambientais', 4.0),
('Taxa de Reclamações Ambientais', 'Percentual de reclamações ambientais vs total de respostas', 'ISO_14001', 'environmental', '(Reclamações/Total respostas) * 100', 5.0),
('Engajamento em Programas Verdes', 'Participação em iniciativas ambientais', 'ISO_14001', 'environmental', 'Percentual de participação voluntária', 70.0),
('Satisfação Comunitária', 'Satisfação da comunidade local', 'ISO_14001', 'environmental', 'Média das avaliações da comunidade', 3.5);

-- Inserir KPIs específicos para ISO 45001
INSERT INTO satisfaction_kpis (name, description, standard, kpi_type, calculation_method, target_value) VALUES
('Índice de Clima de Segurança (ICS)', 'Percepção geral de segurança no trabalho', 'ISO_45001', 'safety', 'Média ponderada das avaliações de segurança', 4.5),
('Taxa de Reportes de Perigos', 'Percentual de trabalhadores que reportam perigos', 'ISO_45001', 'safety', '(Reportes/Total trabalhadores) * 100', 80.0),
('Satisfação com Condições de Trabalho', 'Satisfação com ergonomia e ambiente', 'ISO_45001', 'safety', 'Média das avaliações de condições', 4.0),
('Eficácia de Treinamentos SSO', 'Eficácia percebida dos treinamentos de segurança', 'ISO_45001', 'safety', 'Média das avaliações de treinamento', 4.2),
('Confiança em Lideranças de Segurança', 'Confiança na liderança em temas de segurança', 'ISO_45001', 'safety', 'Média das avaliações de liderança', 4.0);

-- Inserir tipos de partes interessadas
INSERT INTO stakeholders (name, category, type, applicable_standards, contact_info) VALUES
('Colaboradores Internos', 'internal', 'employee', ARRAY['ISO_9001', 'ISO_14001', 'ISO_45001'], '{"department": "all"}'),
('Comunidade Local', 'external', 'community', ARRAY['ISO_14001'], '{"geographic_area": "entorno"}'),
('Sindicatos', 'external', 'union', ARRAY['ISO_45001'], '{"type": "worker_representative"}'),
('Órgãos Ambientais', 'external', 'regulator', ARRAY['ISO_14001'], '{"type": "environmental_agency"}'),
('Clientes Externos', 'external', 'customer', ARRAY['ISO_9001'], '{"type": "external_customer"}'),
('Fornecedores', 'external', 'supplier', ARRAY['ISO_9001', 'ISO_14001'], '{"type": "supplier"}'),
('ONGs Ambientais', 'external', 'ngo', ARRAY['ISO_14001'], '{"focus": "environmental"}'),
('Familiares de Trabalhadores', 'external', 'family', ARRAY['ISO_45001'], '{"relation": "worker_family"}');

-- Habilitar RLS nas novas tabelas
ALTER TABLE stakeholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE survey_question_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE satisfaction_kpis ENABLE ROW LEVEL SECURITY;

-- Políticas RLS permissivas para desenvolvimento
CREATE POLICY "Permitir acesso completo às partes interessadas" ON stakeholders
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir acesso completo aos templates" ON survey_question_templates
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir acesso completo aos KPIs" ON satisfaction_kpis
  FOR ALL USING (true) WITH CHECK (true);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_stakeholders_standards ON stakeholders USING GIN(applicable_standards);
CREATE INDEX IF NOT EXISTS idx_stakeholders_type ON stakeholders(type);
CREATE INDEX IF NOT EXISTS idx_survey_templates_standard ON survey_question_templates(standard);
CREATE INDEX IF NOT EXISTS idx_satisfaction_kpis_standard ON satisfaction_kpis(standard);
CREATE INDEX IF NOT EXISTS idx_satisfaction_surveys_standards ON customer_satisfaction_surveys USING GIN(applicable_standards);
