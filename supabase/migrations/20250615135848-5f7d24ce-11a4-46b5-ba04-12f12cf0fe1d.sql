
-- Adicionar colunas para suporte multi-normas na tabela risks_opportunities
ALTER TABLE risks_opportunities 
ADD COLUMN applicable_standards text[] DEFAULT ARRAY['ISO_9001'],
ADD COLUMN system_type text DEFAULT 'specific' CHECK (system_type IN ('specific', 'integrated')),
ADD COLUMN category_iso_9001 text,
ADD COLUMN category_iso_14001 text,
ADD COLUMN category_iso_45001 text,
ADD COLUMN specific_fields jsonb DEFAULT '{}';

-- Criar tabela para categorias por norma
CREATE TABLE risk_categories_by_standard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  standard text NOT NULL CHECK (standard IN ('ISO_9001', 'ISO_14001', 'ISO_45001')),
  category_name text NOT NULL,
  description text,
  color text DEFAULT '#6366f1',
  created_at timestamptz DEFAULT now(),
  UNIQUE(standard, category_name)
);

-- Inserir categorias pré-definidas para cada norma
INSERT INTO risk_categories_by_standard (standard, category_name, description, color) VALUES
-- ISO 9001
('ISO_9001', 'Estratégicos', 'Riscos relacionados à estratégia organizacional', '#ef4444'),
('ISO_9001', 'Operacionais', 'Riscos nos processos operacionais', '#f59e0b'),
('ISO_9001', 'Financeiros', 'Riscos financeiros e econômicos', '#10b981'),
('ISO_9001', 'Conformidade', 'Riscos de não conformidade com requisitos', '#6366f1'),

-- ISO 14001
('ISO_14001', 'Poluição', 'Riscos de poluição ambiental', '#dc2626'),
('ISO_14001', 'Recursos', 'Riscos relacionados ao uso de recursos naturais', '#059669'),
('ISO_14001', 'Emergências', 'Riscos de emergências ambientais', '#ea580c'),
('ISO_14001', 'Conformidade Legal', 'Riscos de não conformidade legal ambiental', '#7c3aed'),

-- ISO 45001
('ISO_45001', 'Acidentes', 'Riscos de acidentes de trabalho', '#dc2626'),
('ISO_45001', 'Doenças', 'Riscos de doenças ocupacionais', '#c2410c'),
('ISO_45001', 'Emergências', 'Riscos de situações de emergência em SSO', '#ea580c'),
('ISO_45001', 'Comportamentais', 'Riscos relacionados a fatores humanos', '#7c2d12');

-- Criar tabela para critérios de avaliação por norma
CREATE TABLE assessment_criteria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  standard text NOT NULL CHECK (standard IN ('ISO_9001', 'ISO_14001', 'ISO_45001')),
  probability_scale jsonb NOT NULL DEFAULT '{}',
  impact_scale jsonb NOT NULL DEFAULT '{}',
  additional_factors jsonb DEFAULT '{}',
  matrix_colors jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(standard)
);

-- Inserir critérios de avaliação padrão
INSERT INTO assessment_criteria (standard, probability_scale, impact_scale, additional_factors, matrix_colors) VALUES
('ISO_9001', 
 '{"1": "Muito baixa", "2": "Baixa", "3": "Média", "4": "Alta", "5": "Muito alta"}',
 '{"1": "Insignificante", "2": "Menor", "3": "Moderado", "4": "Maior", "5": "Catastrófico"}',
 '{}',
 '{"low": "#10b981", "medium": "#f59e0b", "high": "#ef4444"}'
),
('ISO_14001',
 '{"1": "Muito baixa", "2": "Baixa", "3": "Média", "4": "Alta", "5": "Muito alta"}',
 '{"1": "Insignificante", "2": "Menor", "3": "Moderado", "4": "Maior", "5": "Severo"}',
 '{"significance": {"1": "Não significativo", "2": "Pouco significativo", "3": "Significativo", "4": "Muito significativo", "5": "Extremamente significativo"}}',
 '{"low": "#10b981", "medium": "#f59e0b", "high": "#ef4444"}'
),
('ISO_45001',
 '{"1": "Muito baixa", "2": "Baixa", "3": "Média", "4": "Alta", "5": "Muito alta"}',
 '{"1": "Ferimento menor", "2": "Ferimento moderado", "3": "Ferimento grave", "4": "Morte/invalidez", "5": "Múltiplas mortes"}',
 '{"exposure": {"1": "Raramente", "2": "Ocasionalmente", "3": "Regularmente", "4": "Frequentemente", "5": "Continuamente"}}',
 '{"low": "#10b981", "medium": "#f59e0b", "high": "#ef4444"}'
);

-- Atualizar registros existentes para incluir ISO 9001 por padrão
UPDATE risks_opportunities 
SET applicable_standards = ARRAY['ISO_9001'],
    system_type = 'specific',
    category_iso_9001 = CASE 
      WHEN priority = 'alta' THEN 'Estratégicos'
      WHEN priority = 'media' THEN 'Operacionais'
      ELSE 'Conformidade'
    END
WHERE applicable_standards IS NULL;

-- Criar índices para performance
CREATE INDEX idx_risks_opportunities_standards ON risks_opportunities USING GIN (applicable_standards);
CREATE INDEX idx_risks_opportunities_system_type ON risks_opportunities (system_type);
CREATE INDEX idx_risk_categories_standard ON risk_categories_by_standard (standard);
