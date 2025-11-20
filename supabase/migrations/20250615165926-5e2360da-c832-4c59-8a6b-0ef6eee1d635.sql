
-- Criar tabela principal de solicitações de mudança
CREATE TABLE IF NOT EXISTS change_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  proposer_id TEXT NOT NULL,
  proposer_name TEXT,
  created_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  description TEXT NOT NULL,
  ai_summary TEXT,
  reason TEXT NOT NULL,
  intended_outcome TEXT NOT NULL,
  estimated_time_value INTEGER DEFAULT 1,
  estimated_time_unit TEXT DEFAULT 'Days',
  resources TEXT,
  estimated_costs NUMERIC DEFAULT 0,
  stakeholders_impact TEXT,
  operational_impact TEXT,
  risks TEXT[],
  action_plan TEXT,
  status TEXT DEFAULT 'Draft',
  approval_date TIMESTAMP WITH TIME ZONE,
  implementation_date TIMESTAMP WITH TIME ZONE,
  closure_actions_implemented BOOLEAN,
  closure_difficulties BOOLEAN,
  closure_details TEXT,
  related_ncs TEXT[],
  attachments JSONB DEFAULT '[]',
  history JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Novos campos para multi-normas
  applicable_standards TEXT[] DEFAULT ARRAY['ISO_9001'],
  change_type TEXT DEFAULT 'organizacional',
  environmental_assessment JSONB DEFAULT '{}',
  safety_assessment JSONB DEFAULT '{}',
  quality_assessment JSONB DEFAULT '{}',
  specialized_approvers JSONB DEFAULT '[]',
  template_type TEXT DEFAULT 'standard'
);

-- Criar tabela para aprovadores das mudanças
CREATE TABLE IF NOT EXISTS change_approvers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  change_request_id UUID REFERENCES change_requests(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  user_name TEXT,
  role TEXT NOT NULL,
  approved BOOLEAN,
  approval_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela para tipos de mudança específicos por norma
CREATE TABLE IF NOT EXISTS change_type_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  template_name TEXT NOT NULL,
  applicable_standards TEXT[] NOT NULL,
  required_fields JSONB DEFAULT '[]',
  approval_workflow JSONB DEFAULT '{}',
  assessment_criteria JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela para especialistas/aprovadores por norma
CREATE TABLE IF NOT EXISTS specialized_approvers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  specialization TEXT NOT NULL, -- 'environmental', 'safety', 'quality'
  applicable_standards TEXT[] NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir templates padrão
INSERT INTO change_type_templates (template_name, applicable_standards, required_fields, approval_workflow, assessment_criteria) VALUES
('Processo Produtivo', ARRAY['ISO_9001', 'ISO_14001', 'ISO_45001'], 
 '["environmental_impact", "safety_hazards", "quality_parameters"]'::jsonb,
 '{"steps": ["supervisor", "environmental_specialist", "safety_specialist", "final_approval"]}'::jsonb,
 '{"environmental": ["new_aspects", "significance_change"], "safety": ["new_hazards", "risk_level"], "quality": ["process_change", "product_impact"]}'::jsonb),

('Mudança Organizacional', ARRAY['ISO_9001', 'ISO_14001', 'ISO_45001'],
 '["competence_impact", "environmental_responsibilities", "safety_responsibilities"]'::jsonb,
 '{"steps": ["supervisor", "hr_specialist", "final_approval"]}'::jsonb,
 '{"quality": ["competence_matrix", "process_responsibilities"]}'::jsonb),

('Produto/Serviço', ARRAY['ISO_9001', 'ISO_14001'],
 '["environmental_lifecycle", "customer_requirements"]'::jsonb,
 '{"steps": ["supervisor", "environmental_specialist", "final_approval"]}'::jsonb,
 '{"environmental": ["lifecycle_impact"], "quality": ["customer_satisfaction"]}'::jsonb),

('Layout/Instalações', ARRAY['ISO_14001', 'ISO_45001'],
 '["environmental_conditions", "safety_layout", "emergency_routes"]'::jsonb,
 '{"steps": ["supervisor", "environmental_specialist", "safety_specialist", "final_approval"]}'::jsonb,
 '{"environmental": ["site_conditions"], "safety": ["workplace_safety", "emergency_procedures"]}'::jsonb),

('Introdução de Químicos', ARRAY['ISO_14001', 'ISO_45001'],
 '["chemical_hazards", "environmental_impact", "exposure_assessment"]'::jsonb,
 '{"steps": ["supervisor", "environmental_specialist", "safety_specialist", "final_approval"]}'::jsonb,
 '{"environmental": ["chemical_aspects"], "safety": ["exposure_limits", "ppe_requirements"]}'::jsonb);

-- Inserir aprovadores especializados exemplo
INSERT INTO specialized_approvers (user_id, user_name, specialization, applicable_standards) VALUES
('env_specialist_1', 'Especialista Ambiental', 'environmental', ARRAY['ISO_14001']),
('safety_specialist_1', 'Especialista em SSO', 'safety', ARRAY['ISO_45001']),
('quality_manager_1', 'Gerente de Qualidade', 'quality', ARRAY['ISO_9001']);

-- Habilitar RLS
ALTER TABLE change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE change_approvers ENABLE ROW LEVEL SECURITY;
ALTER TABLE change_type_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE specialized_approvers ENABLE ROW LEVEL SECURITY;

-- Políticas RLS permissivas para desenvolvimento
CREATE POLICY "Permitir acesso completo às mudanças" ON change_requests
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir acesso completo aos aprovadores" ON change_approvers
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir acesso completo aos templates" ON change_type_templates
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir acesso completo aos especialistas" ON specialized_approvers
  FOR ALL USING (true) WITH CHECK (true);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_change_requests_status ON change_requests(status);
CREATE INDEX IF NOT EXISTS idx_change_requests_created_date ON change_requests(created_date);
CREATE INDEX IF NOT EXISTS idx_change_requests_applicable_standards ON change_requests USING GIN(applicable_standards);
CREATE INDEX IF NOT EXISTS idx_change_approvers_change_request_id ON change_approvers(change_request_id);
