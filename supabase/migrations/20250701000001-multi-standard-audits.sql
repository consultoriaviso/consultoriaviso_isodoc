
-- Migração para suporte multi-norma no módulo de Auditorias

-- Adicionar campos multi-norma à tabela de auditorias existente
ALTER TABLE audits 
ADD COLUMN IF NOT EXISTS applicable_standards text[] DEFAULT ARRAY['ISO_9001'::text],
ADD COLUMN IF NOT EXISTS audit_type text DEFAULT 'internal' CHECK (audit_type IN ('internal', 'external', 'certification', 'surveillance')),
ADD COLUMN IF NOT EXISTS audit_scope text DEFAULT 'full_system' CHECK (audit_scope IN ('full_system', 'partial', 'process_specific')),
ADD COLUMN IF NOT EXISTS audit_number text,
ADD COLUMN IF NOT EXISTS audit_objectives text,
ADD COLUMN IF NOT EXISTS audit_criteria text,
ADD COLUMN IF NOT EXISTS system_effectiveness_rating text DEFAULT 'satisfactory' CHECK (system_effectiveness_rating IN ('excellent', 'good', 'satisfactory', 'needs_improvement', 'inadequate')),
ADD COLUMN IF NOT EXISTS integration_data jsonb DEFAULT '{}'::jsonb;

-- Tabela para programas anuais de auditoria
CREATE TABLE IF NOT EXISTS audit_programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year INTEGER NOT NULL,
  applicable_standards text[] DEFAULT ARRAY['ISO_9001'::text],
  total_planned_audits INTEGER DEFAULT 0,
  approved_by text,
  approval_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para cronograma de auditorias
CREATE TABLE IF NOT EXISTS audit_schedule (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID REFERENCES audit_programs(id) ON DELETE CASCADE,
  planned_date TIMESTAMPTZ NOT NULL,
  department text NOT NULL,
  process text,
  standards text[] DEFAULT ARRAY['ISO_9001'::text],
  lead_auditor text,
  audit_team text[],
  estimated_duration INTEGER DEFAULT 8, -- em horas
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'rescheduled', 'cancelled')),
  audit_id UUID REFERENCES audits(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para checklists específicos por norma
CREATE TABLE IF NOT EXISTS audit_checklists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  standard text NOT NULL,
  section text NOT NULL,
  requirement text NOT NULL,
  checkpoints jsonb DEFAULT '[]'::jsonb,
  is_applicable boolean DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para dados específicos ISO 9001
CREATE TABLE IF NOT EXISTS audit_iso9001_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  customer_focus_review text,
  process_performance_analysis text,
  product_service_conformity text,
  customer_satisfaction_trends text,
  corrective_actions_effectiveness text,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para dados específicos ISO 14001
CREATE TABLE IF NOT EXISTS audit_iso14001_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  environmental_aspects_review text,
  legal_compliance_status text,
  environmental_objectives_progress text,
  emergency_procedures_test text,
  waste_management_compliance text,
  energy_consumption_analysis text,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para dados específicos ISO 45001
CREATE TABLE IF NOT EXISTS audit_iso45001_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  hazard_identification_review text,
  risk_assessment_effectiveness text,
  worker_participation_evidence text,
  incident_investigation_quality text,
  safety_training_compliance text,
  ppe_usage_monitoring text,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para não conformidades de auditoria
CREATE TABLE IF NOT EXISTS audit_nonconformities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  standard text NOT NULL,
  clause_reference text NOT NULL,
  description text NOT NULL,
  evidence text,
  level text NOT NULL CHECK (level IN ('major', 'minor', 'observation', 'opportunity')),
  responsible_person text,
  correction_deadline TIMESTAMPTZ,
  corrective_action_deadline TIMESTAMPTZ,
  status text DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'closed', 'verified')),
  nc_module_id UUID, -- Link para o módulo de NC
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para oportunidades de melhoria
CREATE TABLE IF NOT EXISTS audit_opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  description text NOT NULL,
  potential_benefit text,
  recommended_action text,
  priority text DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  responsible_person text,
  target_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para status de ações de auditorias anteriores
CREATE TABLE IF NOT EXISTS audit_previous_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  previous_audit_id UUID REFERENCES audits(id),
  action_description text NOT NULL,
  status text NOT NULL CHECK (status IN ('implemented', 'partially_implemented', 'not_implemented', 'no_longer_applicable')),
  verification_evidence text,
  auditor_comments text,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para templates de auditoria
CREATE TABLE IF NOT EXISTS audit_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  standard text NOT NULL,
  description text,
  checklist_template jsonb DEFAULT '[]'::jsonb,
  typical_duration INTEGER DEFAULT 8,
  recommended_team_size INTEGER DEFAULT 2,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_audits_applicable_standards ON audits USING GIN(applicable_standards);
CREATE INDEX IF NOT EXISTS idx_audit_schedule_program_id ON audit_schedule(program_id);
CREATE INDEX IF NOT EXISTS idx_audit_checklists_audit_id ON audit_checklists(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_iso9001_data_audit_id ON audit_iso9001_data(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_iso14001_data_audit_id ON audit_iso14001_data(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_iso45001_data_audit_id ON audit_iso45001_data(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_nonconformities_audit_id ON audit_nonconformities(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_opportunities_audit_id ON audit_opportunities(audit_id);
CREATE INDEX IF NOT EXISTS idx_audit_previous_actions_audit_id ON audit_previous_actions(audit_id);

-- Row Level Security
ALTER TABLE audit_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_iso9001_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_iso14001_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_iso45001_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_nonconformities ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_previous_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_templates ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can manage audit programs" ON audit_programs
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit schedule" ON audit_schedule
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit checklists" ON audit_checklists
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit ISO 9001 data" ON audit_iso9001_data
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit ISO 14001 data" ON audit_iso14001_data
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit ISO 45001 data" ON audit_iso45001_data
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit nonconformities" ON audit_nonconformities
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit opportunities" ON audit_opportunities
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit previous actions" ON audit_previous_actions
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage audit templates" ON audit_templates
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Triggers para updated_at
CREATE TRIGGER update_audit_programs_updated_at BEFORE UPDATE ON audit_programs
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_audit_schedule_updated_at BEFORE UPDATE ON audit_schedule
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_audit_nonconformities_updated_at BEFORE UPDATE ON audit_nonconformities
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View consolidada para relatórios
CREATE OR REPLACE VIEW audit_consolidated_view AS
SELECT 
  a.*,
  iso9001.customer_focus_review,
  iso9001.process_performance_analysis,
  iso14001.environmental_aspects_review,
  iso14001.legal_compliance_status,
  iso45001.hazard_identification_review,
  iso45001.worker_participation_evidence,
  COUNT(anc.id) as total_nonconformities,
  COUNT(ao.id) as total_opportunities
FROM audits a
LEFT JOIN audit_iso9001_data iso9001 ON a.id = iso9001.audit_id
LEFT JOIN audit_iso14001_data iso14001 ON a.id = iso14001.audit_id
LEFT JOIN audit_iso45001_data iso45001 ON a.id = iso45001.audit_id
LEFT JOIN audit_nonconformities anc ON a.id = anc.audit_id
LEFT JOIN audit_opportunities ao ON a.id = ao.audit_id
GROUP BY a.id, iso9001.id, iso14001.id, iso45001.id;

-- Função para gerar número de auditoria automaticamente
CREATE OR REPLACE FUNCTION generate_audit_number()
RETURNS trigger AS $$
BEGIN
  IF NEW.audit_number IS NULL THEN
    NEW.audit_number := 'AUD-' || EXTRACT(YEAR FROM NOW()) || '-' || LPAD(nextval('audit_number_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Sequência para numeração de auditorias
CREATE SEQUENCE IF NOT EXISTS audit_number_seq START 1;

-- Trigger para gerar número automaticamente
CREATE TRIGGER generate_audit_number_trigger
  BEFORE INSERT ON audits
  FOR EACH ROW
  EXECUTE FUNCTION generate_audit_number();
