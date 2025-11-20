
-- Migração corrigida para expansão multi-standard do módulo de fornecedores

-- 1. Adicionar campos multi-standard na tabela suppliers (apenas se não existirem)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'applicable_standards') THEN
        ALTER TABLE suppliers ADD COLUMN applicable_standards text[] DEFAULT ARRAY['ISO_9001'];
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'supplier_category') THEN
        ALTER TABLE suppliers ADD COLUMN supplier_category text DEFAULT 'quality';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'certifications') THEN
        ALTER TABLE suppliers ADD COLUMN certifications jsonb DEFAULT '[]';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'environmental_licenses') THEN
        ALTER TABLE suppliers ADD COLUMN environmental_licenses jsonb DEFAULT '[]';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'safety_certifications') THEN
        ALTER TABLE suppliers ADD COLUMN safety_certifications jsonb DEFAULT '[]';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'legal_requirements') THEN
        ALTER TABLE suppliers ADD COLUMN legal_requirements jsonb DEFAULT '[]';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'criticality_level') THEN
        ALTER TABLE suppliers ADD COLUMN criticality_level text DEFAULT 'medium';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'suppliers' AND column_name = 'monitoring_frequency') THEN
        ALTER TABLE suppliers ADD COLUMN monitoring_frequency integer DEFAULT 180;
    END IF;
END $$;

-- 2. Criar tabela para critérios de avaliação específicos por norma
CREATE TABLE IF NOT EXISTS supplier_evaluation_criteria_by_standard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  standard text NOT NULL,
  supplier_category text NOT NULL,
  criterion_name text NOT NULL,
  criterion_description text,
  default_weight numeric DEFAULT 25,
  is_mandatory boolean DEFAULT false,
  legal_requirement_ref text,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(standard, supplier_category, criterion_name)
);

-- 3. Expandir tabela supplier_evaluations para campos específicos por norma (apenas se não existirem)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_evaluations' AND column_name = 'environmental_assessment') THEN
        ALTER TABLE supplier_evaluations ADD COLUMN environmental_assessment jsonb DEFAULT '{}';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_evaluations' AND column_name = 'safety_assessment') THEN
        ALTER TABLE supplier_evaluations ADD COLUMN safety_assessment jsonb DEFAULT '{}';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_evaluations' AND column_name = 'legal_compliance_check') THEN
        ALTER TABLE supplier_evaluations ADD COLUMN legal_compliance_check jsonb DEFAULT '{}';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_evaluations' AND column_name = 'certification_verification') THEN
        ALTER TABLE supplier_evaluations ADD COLUMN certification_verification jsonb DEFAULT '{}';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_evaluations' AND column_name = 'improvement_recommendations') THEN
        ALTER TABLE supplier_evaluations ADD COLUMN improvement_recommendations text[];
    END IF;
END $$;

-- 4. Criar tabela para documentos obrigatórios por tipo de fornecedor
CREATE TABLE IF NOT EXISTS supplier_required_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_category text NOT NULL,
  applicable_standard text NOT NULL,
  document_type text NOT NULL,
  document_name text NOT NULL,
  is_mandatory boolean DEFAULT true,
  validity_period_months integer,
  legal_requirement_ref text,
  verification_frequency_days integer DEFAULT 90,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(supplier_category, applicable_standard, document_type)
);

-- 5. Criar tabela para alertas e notificações de fornecedores
CREATE TABLE IF NOT EXISTS supplier_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid REFERENCES suppliers(id) ON DELETE CASCADE,
  alert_type text NOT NULL,
  priority text NOT NULL DEFAULT 'medium',
  message text NOT NULL,
  due_date timestamp with time zone,
  resolved boolean DEFAULT false,
  resolved_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now()
);

-- 6. Inserir critérios padrão por norma e categoria (usando ON CONFLICT)
INSERT INTO supplier_evaluation_criteria_by_standard (standard, supplier_category, criterion_name, criterion_description, default_weight, is_mandatory, legal_requirement_ref) VALUES
-- ISO 9001 Quality Criteria
('ISO_9001', 'quality', 'Qualidade do Produto', 'Conformidade com especificações técnicas', 30, true, 'ISO 9001:2015'),
('ISO_9001', 'quality', 'Prazo de Entrega', 'Cumprimento de prazos acordados', 25, true, 'ISO 9001:2015'),
('ISO_9001', 'quality', 'Preço Competitivo', 'Relação custo-benefício adequada', 20, false, null),
('ISO_9001', 'quality', 'Atendimento', 'Qualidade no atendimento e comunicação', 15, false, null),
('ISO_9001', 'quality', 'Certificação ISO', 'Certificação em sistema de gestão da qualidade', 10, false, 'ISO 9001:2015'),

-- ISO 14001 Environmental Criteria
('ISO_14001', 'environmental', 'Licenças Ambientais', 'Validade de licenças ambientais obrigatórias', 35, true, 'Licença de Operação'),
('ISO_14001', 'environmental', 'Gestão de Resíduos', 'Procedimentos adequados para gestão de resíduos', 25, true, 'PNRS Lei 12.305/2010'),
('ISO_14001', 'environmental', 'Controle de Emissões', 'Conformidade com limites de emissões', 20, true, 'CONAMA 491/2018'),
('ISO_14001', 'environmental', 'Uso de Recursos', 'Eficiência no uso de recursos naturais', 15, false, null),
('ISO_14001', 'environmental', 'Certificação Ambiental', 'ISO 14001 ou certificação equivalente', 5, false, 'ISO 14001:2015'),

-- ISO 45001 Safety Criteria  
('ISO_45001', 'safety', 'Certificações SSO', 'Certificações em segurança e saúde ocupacional', 30, true, 'NR-1'),
('ISO_45001', 'safety', 'Histórico de Acidentes', 'Registro de acidentes e incidentes de trabalho', 25, true, 'NR-4'),
('ISO_45001', 'safety', 'Treinamentos Obrigatórios', 'Comprovação de treinamentos de segurança', 20, true, 'NR-18'),
('ISO_45001', 'safety', 'Procedimentos de Segurança', 'Existência de procedimentos de trabalho seguro', 15, true, 'NR-35'),
('ISO_45001', 'safety', 'Certificação OHSAS/ISO 45001', 'Certificação em sistema de gestão de SSO', 10, false, 'ISO 45001:2018')
ON CONFLICT (standard, supplier_category, criterion_name) DO NOTHING;

-- 7. Inserir documentos obrigatórios por categoria (usando ON CONFLICT)
INSERT INTO supplier_required_documents (supplier_category, applicable_standard, document_type, document_name, is_mandatory, validity_period_months, legal_requirement_ref, verification_frequency_days) VALUES
-- Environmental Documents
('environmental', 'ISO_14001', 'license_operation', 'Licença de Operação', true, 60, 'Lei 6.938/1981', 30),
('environmental', 'ISO_14001', 'license_installation', 'Licença de Instalação', true, 24, 'Resolução CONAMA 237/1997', 90),
('environmental', 'ISO_14001', 'certificate_waste', 'Certificado de Destinação de Resíduos', true, 12, 'PNRS Lei 12.305/2010', 60),
('environmental', 'ISO_14001', 'analysis_effluent', 'Laudo de Análise de Efluentes', true, 6, 'CONAMA 430/2011', 30),
('environmental', 'ISO_14001', 'report_emissions', 'Relatório de Inventário de Emissões', true, 12, 'CONAMA 491/2018', 90),

-- Safety Documents
('safety', 'ISO_45001', 'certificate_cndt', 'CNDT - Cadastro Nacional de Acidentes', true, 12, 'NR-4', 90),
('safety', 'ISO_45001', 'certificate_nr35', 'Certificado de Treinamento NR-35', true, 24, 'NR-35', 60),
('safety', 'ISO_45001', 'certificate_nr18', 'Certificado de Treinamento NR-18', true, 24, 'NR-18', 60),
('safety', 'ISO_45001', 'analysis_ltcat', 'LTCAT - Laudo Técnico de Condições Ambientais', true, 36, 'NR-15', 180),
('safety', 'ISO_45001', 'report_ergonomic', 'Relatório de Análise Ergonômica', true, 36, 'NR-17', 180),

-- Quality Documents (existing)
('quality', 'ISO_9001', 'certificate_iso9001', 'Certificado ISO 9001', false, 36, 'ISO 9001:2015', 180),
('quality', 'ISO_9001', 'analysis_quality', 'Relatório de Ensaios de Qualidade', true, 6, 'ISO 9001:2015', 90)
ON CONFLICT (supplier_category, applicable_standard, document_type) DO NOTHING;

-- 8. Atualizar constraints (remover se existir e recriar)
ALTER TABLE suppliers DROP CONSTRAINT IF EXISTS suppliers_supplier_category_check;
ALTER TABLE suppliers ADD CONSTRAINT suppliers_supplier_category_check 
CHECK (supplier_category IN ('quality', 'environmental', 'safety', 'integrated'));

ALTER TABLE suppliers DROP CONSTRAINT IF EXISTS suppliers_criticality_level_check;
ALTER TABLE suppliers ADD CONSTRAINT suppliers_criticality_level_check 
CHECK (criticality_level IN ('low', 'medium', 'high', 'critical'));

-- 9. Criar índices para melhor performance (apenas se não existirem)
CREATE INDEX IF NOT EXISTS idx_suppliers_standards ON suppliers USING GIN (applicable_standards);
CREATE INDEX IF NOT EXISTS idx_suppliers_category ON suppliers (supplier_category);
CREATE INDEX IF NOT EXISTS idx_suppliers_criticality ON suppliers (criticality_level);
CREATE INDEX IF NOT EXISTS idx_supplier_alerts_type ON supplier_alerts (alert_type);
CREATE INDEX IF NOT EXISTS idx_supplier_alerts_priority ON supplier_alerts (priority);
CREATE INDEX IF NOT EXISTS idx_supplier_alerts_due_date ON supplier_alerts (due_date);

-- 10. Criar funções e triggers
CREATE OR REPLACE FUNCTION calculate_weighted_score_by_standard(
  standard_param text,
  category_param text,
  scores_param jsonb
) RETURNS numeric AS $$
DECLARE
  total_score numeric := 0;
  total_weight numeric := 0;
  criterion_record record;
  score_value numeric;
BEGIN
  FOR criterion_record IN 
    SELECT criterion_name, default_weight 
    FROM supplier_evaluation_criteria_by_standard
    WHERE standard = standard_param AND supplier_category = category_param
  LOOP
    score_value := (scores_param ->> criterion_record.criterion_name)::numeric;
    
    IF score_value IS NOT NULL THEN
      total_score := total_score + (score_value * criterion_record.default_weight / 100);
      total_weight := total_weight + criterion_record.default_weight;
    END IF;
  END LOOP;
  
  IF total_weight > 0 THEN
    RETURN (total_score * 100 / total_weight);
  ELSE
    RETURN 0;
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_supplier_alerts()
RETURNS TRIGGER AS $$
DECLARE
  doc_record record;
  alert_exists boolean;
BEGIN
  FOR doc_record IN 
    SELECT 
      NEW.id as supplier_id,
      cert->>'type' as doc_type,
      (cert->>'expiry_date')::timestamp as expiry_date
    FROM jsonb_array_elements(NEW.certifications) AS cert
    WHERE (cert->>'expiry_date')::timestamp <= now() + interval '30 days'
      AND (cert->>'expiry_date')::timestamp > now()
  LOOP
    SELECT EXISTS(
      SELECT 1 FROM supplier_alerts 
      WHERE supplier_id = doc_record.supplier_id 
        AND alert_type = 'certification_expiry'
        AND message LIKE '%' || doc_record.doc_type || '%'
        AND resolved = false
    ) INTO alert_exists;
    
    IF NOT alert_exists THEN
      INSERT INTO supplier_alerts (supplier_id, alert_type, priority, message, due_date)
      VALUES (
        doc_record.supplier_id,
        'certification_expiry',
        'high',
        'Documento ' || doc_record.doc_type || ' vence em breve',
        doc_record.expiry_date
      );
    END IF;
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_generate_supplier_alerts ON suppliers;
CREATE TRIGGER trigger_generate_supplier_alerts
  AFTER INSERT OR UPDATE ON suppliers
  FOR EACH ROW
  EXECUTE FUNCTION generate_supplier_alerts();
