
-- Migração para expandir o módulo de documentos para múltiplas normas ISO
-- FASE 1: Estrutura Base Expandida

-- 1. Adicionar novas colunas à tabela documents
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS applicable_standards TEXT[] DEFAULT ARRAY['ISO_9001'],
ADD COLUMN IF NOT EXISTS document_category TEXT DEFAULT 'quality',
ADD COLUMN IF NOT EXISTS document_type_specific TEXT DEFAULT 'procedure',
ADD COLUMN IF NOT EXISTS is_external_document BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS environmental_fields JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS safety_fields JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS legal_requirement_ref TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS validity_date DATE DEFAULT NULL,
ADD COLUMN IF NOT EXISTS source_organization TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS target_audience TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS training_required BOOLEAN DEFAULT FALSE;

-- 2. Criar tabela para tipos de documentos específicos por norma
CREATE TABLE IF NOT EXISTS document_types_by_standard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  standard TEXT NOT NULL CHECK (standard IN ('ISO_9001', 'ISO_14001', 'ISO_45001')),
  category TEXT NOT NULL,
  document_type TEXT NOT NULL,
  description TEXT,
  required_fields JSONB DEFAULT '[]',
  template_id UUID DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(standard, category, document_type)
);

-- 3. Criar tabela para templates de documentos
CREATE TABLE IF NOT EXISTS document_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  standard TEXT NOT NULL CHECK (standard IN ('ISO_9001', 'ISO_14001', 'ISO_45001')),
  category TEXT NOT NULL,
  document_type TEXT NOT NULL,
  template_content JSONB DEFAULT '{}',
  required_fields JSONB DEFAULT '[]',
  default_approvers JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Criar tabela para aprovadores especializados
CREATE TABLE IF NOT EXISTS specialized_document_approvers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  user_name TEXT NOT NULL,
  specialization TEXT NOT NULL CHECK (specialization IN ('environmental', 'safety', 'quality', 'sesmt', 'legal')),
  applicable_standards TEXT[] NOT NULL,
  department TEXT DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Inserir tipos de documentos por norma
INSERT INTO document_types_by_standard (standard, category, document_type, description, required_fields) VALUES
-- ISO 9001 (existentes)
('ISO_9001', 'procedures', 'operational_procedure', 'Procedimento Operacional Padrão', '["title", "objective", "scope", "responsible"]'),
('ISO_9001', 'instructions', 'work_instruction', 'Instrução de Trabalho', '["title", "procedure_steps", "responsible"]'),
('ISO_9001', 'forms', 'quality_form', 'Formulário de Qualidade', '["title", "fields", "responsible"]'),
('ISO_9001', 'records', 'quality_record', 'Registro de Qualidade', '["title", "data_fields", "retention_period"]'),

-- ISO 14001 (novos)
('ISO_14001', 'procedures', 'environmental_procedure', 'Procedimento Ambiental', '["title", "environmental_aspect", "objective", "scope"]'),
('ISO_14001', 'instructions', 'environmental_instruction', 'Instrução Ambiental', '["title", "environmental_aspect", "procedure_steps"]'),
('ISO_14001', 'emergency', 'environmental_emergency_plan', 'Plano de Emergência Ambiental', '["title", "emergency_type", "response_procedures", "contacts"]'),
('ISO_14001', 'licenses', 'environmental_license', 'Licença Ambiental', '["title", "issuing_agency", "validity_date", "legal_requirement"]'),
('ISO_14001', 'reports', 'environmental_report', 'Laudo/Relatório Ambiental', '["title", "report_type", "validity_date", "responsible_technician"]'),
('ISO_14001', 'inventories', 'aspects_impacts_inventory', 'Inventário de Aspectos e Impactos', '["title", "process", "environmental_aspects", "impacts"]'),
('ISO_14001', 'monitoring', 'environmental_monitoring_plan', 'Plano de Monitoramento Ambiental', '["title", "parameters", "frequency", "responsible"]'),

-- ISO 45001 (novos)
('ISO_45001', 'procedures', 'sso_procedure', 'Procedimento de SSO', '["title", "hazard_related", "objective", "scope"]'),
('ISO_45001', 'instructions', 'safe_work_instruction', 'Instrução de Trabalho Seguro', '["title", "hazard_related", "safety_measures", "ppe_required"]'),
('ISO_45001', 'analysis', 'preliminary_risk_analysis', 'Análise Preliminar de Risco (APR)', '["title", "activity", "hazards", "risk_level", "control_measures"]'),
('ISO_45001', 'emergency', 'sso_emergency_plan', 'Plano de Emergência e Evacuação', '["title", "emergency_type", "evacuation_procedures", "assembly_points"]'),
('ISO_45001', 'reports', 'technical_report', 'Laudo Técnico (LTCAT, PPRA, PCMSO)', '["title", "report_type", "validity_date", "responsible_technician"]'),
('ISO_45001', 'certificates', 'equipment_calibration', 'Certificado de Calibração de Equipamentos', '["title", "equipment", "calibration_date", "next_calibration"]'),
('ISO_45001', 'programs', 'prevention_program', 'Programa de Prevenção', '["title", "program_type", "objectives", "activities"]'),
('ISO_45001', 'investigations', 'accident_investigation', 'Relatório de Investigação de Acidentes', '["title", "incident_date", "description", "causes", "corrective_actions"]');

-- 6. Inserir templates básicos
INSERT INTO document_templates (name, standard, category, document_type, template_content, required_fields) VALUES
('Template - Procedimento Ambiental', 'ISO_14001', 'procedures', 'environmental_procedure', 
 '{"sections": ["objetivo", "aplicacao", "definicoes", "responsabilidades", "procedimento", "registros"], "environmental_fields": ["aspecto_ambiental", "impacto_ambiental", "situacao_emergencia"]}',
 '["title", "environmental_aspect", "objective", "scope", "environmental_impact"]'),
 
('Template - APR', 'ISO_45001', 'analysis', 'preliminary_risk_analysis',
 '{"sections": ["atividade", "perigos_identificados", "consequencias", "medidas_controle", "classificacao_risco"], "safety_fields": ["hazards", "risk_level", "control_measures", "ppe_required"]}',
 '["title", "activity", "hazards", "risk_level", "control_measures"]'),
 
('Template - Instrução de Trabalho Seguro', 'ISO_45001', 'instructions', 'safe_work_instruction',
 '{"sections": ["objetivo", "aplicacao", "equipamentos", "procedimento", "cuidados_especiais"], "safety_fields": ["ppe_required", "hazards", "safety_measures"]}',
 '["title", "hazard_related", "safety_measures", "ppe_required"]');

-- 7. Criar índices para otimização
CREATE INDEX IF NOT EXISTS idx_documents_applicable_standards ON documents USING GIN (applicable_standards);
CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(document_category);
CREATE INDEX IF NOT EXISTS idx_documents_type_specific ON documents(document_type_specific);
CREATE INDEX IF NOT EXISTS idx_documents_external ON documents(is_external_document);
CREATE INDEX IF NOT EXISTS idx_documents_training_required ON documents(training_required);
CREATE INDEX IF NOT EXISTS idx_document_types_standard ON document_types_by_standard(standard);
CREATE INDEX IF NOT EXISTS idx_document_templates_standard ON document_templates(standard);
CREATE INDEX IF NOT EXISTS idx_specialized_approvers_standards ON specialized_document_approvers USING GIN (applicable_standards);

-- 8. Atualizar documentos existentes para nova estrutura
UPDATE documents 
SET 
  applicable_standards = ARRAY['ISO_9001'],
  document_category = 'quality',
  document_type_specific = CASE 
    WHEN department = 'quality' THEN 'operational_procedure'
    ELSE 'procedure'
  END
WHERE applicable_standards IS NULL;

-- 9. Habilitar RLS nas novas tabelas
ALTER TABLE document_types_by_standard ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE specialized_document_approvers ENABLE ROW LEVEL SECURITY;

-- 10. Criar políticas RLS permissivas para desenvolvimento
CREATE POLICY "Allow all operations on document_types_by_standard" ON document_types_by_standard FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on document_templates" ON document_templates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on specialized_document_approvers" ON specialized_document_approvers FOR ALL USING (true) WITH CHECK (true);

-- 11. Criar triggers para updated_at (se a função existir)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
        DROP TRIGGER IF EXISTS update_document_templates_updated_at ON document_templates;
        CREATE TRIGGER update_document_templates_updated_at 
            BEFORE UPDATE ON document_templates 
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;
