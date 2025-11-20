
-- Migração para suporte multi-norma no módulo de Análise Crítica pela Direção

-- Adicionar campos multi-norma à tabela principal
ALTER TABLE management_reviews 
ADD COLUMN IF NOT EXISTS applicable_standards text[] DEFAULT ARRAY['ISO_9001'::text],
ADD COLUMN IF NOT EXISTS system_type text DEFAULT 'specific' CHECK (system_type IN ('specific', 'integrated')),
ADD COLUMN IF NOT EXISTS integration_settings jsonb DEFAULT '{}'::jsonb;

-- Tabela para dados específicos ambientais (ISO 14001)
CREATE TABLE IF NOT EXISTS review_environmental_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  environmental_aspects jsonb DEFAULT '[]'::jsonb,
  legal_compliance_status text,
  environmental_objectives_progress jsonb DEFAULT '{}'::jsonb,
  environmental_incidents jsonb DEFAULT '[]'::jsonb,
  environmental_monitoring_data jsonb DEFAULT '{}'::jsonb,
  emergency_preparedness_review text,
  stakeholder_communications text,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para dados específicos de SSO (ISO 45001)
CREATE TABLE IF NOT EXISTS review_sso_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  hazard_identification jsonb DEFAULT '[]'::jsonb,
  risk_assessment_effectiveness text,
  sso_objectives_progress jsonb DEFAULT '{}'::jsonb,
  accident_incident_trends jsonb DEFAULT '[]'::jsonb,
  worker_participation_feedback text,
  health_surveillance_results text,
  emergency_response_effectiveness text,
  competence_evaluation text,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para configurações de integração com outros módulos
CREATE TABLE IF NOT EXISTS review_integration_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  module_name text NOT NULL,
  standard text NOT NULL,
  auto_import boolean DEFAULT true,
  last_sync TIMESTAMPTZ,
  sync_frequency text DEFAULT 'manual' CHECK (sync_frequency IN ('realtime', 'daily', 'weekly', 'manual')),
  integration_data jsonb DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela para dados de integração automática
CREATE TABLE IF NOT EXISTS review_integration_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  source_module text NOT NULL,
  source_standard text NOT NULL,
  data_type text NOT NULL,
  imported_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  import_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status text DEFAULT 'active' CHECK (status IN ('active', 'archived'))
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_review_environmental_data_review_id ON review_environmental_data(review_id);
CREATE INDEX IF NOT EXISTS idx_review_sso_data_review_id ON review_sso_data(review_id);
CREATE INDEX IF NOT EXISTS idx_review_integration_config_review_id ON review_integration_config(review_id);
CREATE INDEX IF NOT EXISTS idx_review_integration_data_review_id ON review_integration_data(review_id);
CREATE INDEX IF NOT EXISTS idx_management_reviews_applicable_standards ON management_reviews USING GIN(applicable_standards);
CREATE INDEX IF NOT EXISTS idx_review_integration_data_source ON review_integration_data(source_module, source_standard);

-- Row Level Security
ALTER TABLE review_environmental_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_sso_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_integration_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_integration_data ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can manage environmental data" ON review_environmental_data
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage SSO data" ON review_sso_data
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage integration config" ON review_integration_config
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage integration data" ON review_integration_data
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Triggers para updated_at
CREATE TRIGGER update_review_environmental_data_updated_at BEFORE UPDATE ON review_environmental_data
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_review_sso_data_updated_at BEFORE UPDATE ON review_sso_data
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Views para relatórios consolidados
CREATE OR REPLACE VIEW management_review_consolidated AS
SELECT 
  mr.*,
  red.environmental_aspects,
  red.legal_compliance_status,
  red.environmental_objectives_progress,
  rsd.hazard_identification,
  rsd.risk_assessment_effectiveness,
  rsd.sso_objectives_progress,
  rsd.worker_participation_feedback
FROM management_reviews mr
LEFT JOIN review_environmental_data red ON mr.id = red.review_id
LEFT JOIN review_sso_data rsd ON mr.id = rsd.review_id;
