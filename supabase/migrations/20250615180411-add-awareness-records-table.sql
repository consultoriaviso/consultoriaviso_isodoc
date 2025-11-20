
-- Criar tabela para registros detalhados de conscientização
CREATE TABLE IF NOT EXISTS awareness_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  standard TEXT NOT NULL CHECK (standard IN ('ISO_9001', 'ISO_14001', 'ISO_45001')),
  awareness_date DATE NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('presencial', 'online', 'material_entregue')),
  conducted_by_id UUID DEFAULT NULL,
  conducted_by_name TEXT NOT NULL,
  duration_hours DECIMAL(4,2) DEFAULT 1.0,
  materials_used TEXT[] DEFAULT ARRAY[]::TEXT[],
  evidence_urls TEXT[] DEFAULT ARRAY[]::TEXT[],
  evaluation_result TEXT CHECK (evaluation_result IN ('aprovado', 'reprovado', 'nao_aplicavel')),
  evaluation_score DECIMAL(4,2) DEFAULT NULL,
  observations TEXT DEFAULT NULL,
  expiry_date DATE DEFAULT NULL,
  is_valid BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela para conteúdos padrão de conscientização
CREATE TABLE IF NOT EXISTS awareness_content_standards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  standard TEXT NOT NULL CHECK (standard IN ('ISO_9001', 'ISO_14001', 'ISO_45001')),
  content_title TEXT NOT NULL,
  content_description TEXT NOT NULL,
  is_mandatory BOOLEAN DEFAULT FALSE,
  minimum_duration_hours DECIMAL(4,2) DEFAULT 1.0,
  validity_period_months INTEGER DEFAULT 12,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_awareness_records_employee_id ON awareness_records(employee_id);
CREATE INDEX IF NOT EXISTS idx_awareness_records_standard ON awareness_records(standard);
CREATE INDEX IF NOT EXISTS idx_awareness_records_expiry_date ON awareness_records(expiry_date);
CREATE INDEX IF NOT EXISTS idx_awareness_content_standards_standard ON awareness_content_standards(standard);

-- Habilitar RLS
ALTER TABLE awareness_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE awareness_content_standards ENABLE ROW LEVEL SECURITY;

-- Criar políticas RLS básicas (permissivas para desenvolvimento)
CREATE POLICY "Allow all operations on awareness_records" ON awareness_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on awareness_content_standards" ON awareness_content_standards FOR ALL USING (true) WITH CHECK (true);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_awareness_records_updated_at 
    BEFORE UPDATE ON awareness_records 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_awareness_content_standards_updated_at 
    BEFORE UPDATE ON awareness_content_standards 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Inserir alguns conteúdos padrão de exemplo
INSERT INTO awareness_content_standards (standard, content_title, content_description, is_mandatory, minimum_duration_hours, validity_period_months) VALUES
('ISO_9001', 'Princípios da Qualidade', 'Conscientização sobre os 7 princípios da gestão da qualidade', true, 2.0, 24),
('ISO_9001', 'Política e Objetivos da Qualidade', 'Apresentação da política e objetivos da qualidade da organização', true, 1.0, 12),
('ISO_14001', 'Política Ambiental', 'Conscientização sobre a política ambiental e aspectos ambientais', true, 2.0, 12),
('ISO_14001', 'Procedimentos de Emergência Ambiental', 'Treinamento em procedimentos de emergência ambiental', true, 1.5, 12),
('ISO_45001', 'Política de SSO', 'Conscientização sobre a política de segurança e saúde ocupacional', true, 2.0, 12),
('ISO_45001', 'Identificação de Perigos', 'Treinamento para identificação de perigos e avaliação de riscos', true, 3.0, 12);
