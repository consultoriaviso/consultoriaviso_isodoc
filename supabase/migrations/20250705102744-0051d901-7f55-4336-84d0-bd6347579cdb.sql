-- FASE 1: Reformulação completa do módulo Processos Operacionais para ISO 9001, 14001 e 45001

-- Atualizar tabela principal de processos operacionais
ALTER TABLE operational_processes 
ADD COLUMN IF NOT EXISTS environmental_aspects JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS environmental_impacts JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS safety_hazards JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS safety_risks JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS legal_requirements JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS stakeholders JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS process_map_data JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS approval_workflow JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS integration_points JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS performance_indicators JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS competency_requirements JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS criticality_assessment JSONB DEFAULT '{}';

-- Tabela de avaliação de riscos por processo e norma
CREATE TABLE IF NOT EXISTS process_risk_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  standard TEXT NOT NULL CHECK (standard IN ('ISO_9001', 'ISO_14001', 'ISO_45001')),
  risk_type TEXT NOT NULL,
  risk_description TEXT NOT NULL,
  probability INTEGER CHECK (probability BETWEEN 1 AND 5),
  impact INTEGER CHECK (impact BETWEEN 1 AND 5),
  risk_level TEXT GENERATED ALWAYS AS (
    CASE 
      WHEN probability * impact <= 5 THEN 'low'
      WHEN probability * impact <= 12 THEN 'medium'
      ELSE 'high'
    END
  ) STORED,
  control_measures TEXT,
  responsible_id UUID REFERENCES users_auth(id),
  review_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'mitigated', 'transferred', 'accepted')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de aspectos ambientais por processo (ISO 14001)
CREATE TABLE IF NOT EXISTS process_environmental_aspects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  aspect_name TEXT NOT NULL,
  environmental_impact TEXT NOT NULL,
  significance_level TEXT CHECK (significance_level IN ('low', 'medium', 'high')),
  legal_requirement TEXT,
  control_measures TEXT,
  monitoring_method TEXT,
  responsible_id UUID REFERENCES users_auth(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de perigos de segurança por processo (ISO 45001)
CREATE TABLE IF NOT EXISTS process_safety_hazards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  hazard_type TEXT NOT NULL,
  hazard_description TEXT NOT NULL,
  exposed_workers TEXT,
  severity INTEGER CHECK (severity BETWEEN 1 AND 5),
  likelihood INTEGER CHECK (likelihood BETWEEN 1 AND 5),
  risk_rating TEXT GENERATED ALWAYS AS (
    CASE 
      WHEN severity * likelihood <= 5 THEN 'low'
      WHEN severity * likelihood <= 12 THEN 'medium'
      ELSE 'high'
    END
  ) STORED,
  control_measures TEXT,
  ppe_required TEXT,
  training_required BOOLEAN DEFAULT FALSE,
  responsible_id UUID REFERENCES users_auth(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de matriz de competências por processo
CREATE TABLE IF NOT EXISTS process_competency_matrix (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  competency_name TEXT NOT NULL,
  competency_type TEXT CHECK (competency_type IN ('technical', 'behavioral', 'regulatory')),
  required_level TEXT CHECK (required_level IN ('basic', 'intermediate', 'advanced', 'expert')),
  certification_required BOOLEAN DEFAULT FALSE,
  training_hours INTEGER,
  renewal_period INTEGER, -- em meses
  applicable_standards TEXT[] DEFAULT ARRAY['ISO_9001'],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de pontos de integração com outros módulos
CREATE TABLE IF NOT EXISTS process_integration_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  integration_type TEXT NOT NULL CHECK (integration_type IN ('risks', 'non_conformities', 'indicators', 'documents', 'suppliers', 'audits')),
  integration_config JSONB DEFAULT '{}',
  auto_sync BOOLEAN DEFAULT FALSE,
  sync_frequency TEXT,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de workflow de aprovação
CREATE TABLE IF NOT EXISTS process_approval_workflow (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  workflow_step INTEGER NOT NULL,
  approver_role TEXT NOT NULL,
  approver_id UUID REFERENCES users_auth(id),
  approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected', 'skipped')),
  approval_date TIMESTAMPTZ,
  comments TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(process_id, workflow_step)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_process_risk_assessments_process_id ON process_risk_assessments(process_id);
CREATE INDEX IF NOT EXISTS idx_process_risk_assessments_standard ON process_risk_assessments(standard);
CREATE INDEX IF NOT EXISTS idx_process_environmental_aspects_process_id ON process_environmental_aspects(process_id);
CREATE INDEX IF NOT EXISTS idx_process_safety_hazards_process_id ON process_safety_hazards(process_id);
CREATE INDEX IF NOT EXISTS idx_process_competency_matrix_process_id ON process_competency_matrix(process_id);
CREATE INDEX IF NOT EXISTS idx_process_integration_points_process_id ON process_integration_points(process_id);
CREATE INDEX IF NOT EXISTS idx_process_approval_workflow_process_id ON process_approval_workflow(process_id);

-- Row Level Security (RLS)
ALTER TABLE process_risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_environmental_aspects ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_safety_hazards ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_competency_matrix ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_integration_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_approval_workflow ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para todas as novas tabelas
CREATE POLICY "Users can view process risk assessments" ON process_risk_assessments
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process risk assessments" ON process_risk_assessments
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process risk assessments" ON process_risk_assessments
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process risk assessments" ON process_risk_assessments
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process environmental aspects" ON process_environmental_aspects
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process environmental aspects" ON process_environmental_aspects
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process environmental aspects" ON process_environmental_aspects
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process environmental aspects" ON process_environmental_aspects
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process safety hazards" ON process_safety_hazards
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process safety hazards" ON process_safety_hazards
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process safety hazards" ON process_safety_hazards
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process safety hazards" ON process_safety_hazards
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process competency matrix" ON process_competency_matrix
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process competency matrix" ON process_competency_matrix
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process competency matrix" ON process_competency_matrix
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process competency matrix" ON process_competency_matrix
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process integration points" ON process_integration_points
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process integration points" ON process_integration_points
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process integration points" ON process_integration_points
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process integration points" ON process_integration_points
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process approval workflow" ON process_approval_workflow
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process approval workflow" ON process_approval_workflow
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process approval workflow" ON process_approval_workflow
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process approval workflow" ON process_approval_workflow
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Triggers para updated_at
CREATE TRIGGER update_process_risk_assessments_updated_at 
  BEFORE UPDATE ON process_risk_assessments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_environmental_aspects_updated_at 
  BEFORE UPDATE ON process_environmental_aspects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_safety_hazards_updated_at 
  BEFORE UPDATE ON process_safety_hazards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_competency_matrix_updated_at 
  BEFORE UPDATE ON process_competency_matrix
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_integration_points_updated_at 
  BEFORE UPDATE ON process_integration_points
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_approval_workflow_updated_at 
  BEFORE UPDATE ON process_approval_workflow
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();