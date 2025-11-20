
-- Migração para expansão multi-standard do módulo de calibração

-- 1. Adicionar colunas para multi-standard na tabela equipment
ALTER TABLE equipment 
ADD COLUMN applicable_standards text[] DEFAULT ARRAY['ISO_9001'],
ADD COLUMN criticality_by_standard jsonb DEFAULT '{"ISO_9001": "medium"}',
ADD COLUMN environmental_fields jsonb DEFAULT NULL,
ADD COLUMN safety_fields jsonb DEFAULT NULL;

-- 2. Criar índices para melhor performance
CREATE INDEX idx_equipment_applicable_standards ON equipment USING GIN (applicable_standards);
CREATE INDEX idx_equipment_criticality ON equipment USING GIN (criticality_by_standard);

-- 3. Adicionar novos tipos de categoria específicos por norma
-- Atualizar constraint para incluir novas categorias
ALTER TABLE equipment DROP CONSTRAINT IF EXISTS equipment_category_check;
ALTER TABLE equipment ADD CONSTRAINT equipment_category_check 
CHECK (category IN (
  'Mechanical', 'Electrical', 'Thermal', 'Other',
  'Environmental_pH', 'Environmental_Gas', 'Environmental_Flow', 'Environmental_Noise', 
  'Environmental_Air_Quality', 'Environmental_Sampling', 'Environmental_Waste',
  'Safety_Noise', 'Safety_Illuminance', 'Safety_Gas', 'Safety_Vibration', 
  'Safety_Radiation', 'Safety_PPE', 'Safety_Ergonomic'
));

-- 4. Criar tabela para padrões de referência específicos por norma
CREATE TABLE IF NOT EXISTS calibration_standards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  standard_name text NOT NULL,
  applicable_standard text NOT NULL,
  category text NOT NULL,
  description text,
  traceability_chain text,
  certification_body text,
  validity_period integer DEFAULT 365,
  created_at timestamp with time zone DEFAULT now()
);

-- 5. Inserir padrões de referência por norma
INSERT INTO calibration_standards (standard_name, applicable_standard, category, description, traceability_chain) VALUES
-- ISO 14001 Standards
('Padrão pH NIST', 'ISO_14001', 'Environmental_pH', 'Soluções tampão certificadas NIST', 'NIST → INMETRO → Laboratório'),
('Padrão Gases Certificados', 'ISO_14001', 'Environmental_Gas', 'Misturas gasosas certificadas', 'NPL → INMETRO → Laboratório'),
('Padrão Turbidez', 'ISO_14001', 'Environmental_pH', 'Padrões de turbidez formazina', 'ISO → INMETRO → Laboratório'),
('Padrão Condutividade', 'ISO_14001', 'Environmental_pH', 'Soluções de condutividade certificadas', 'NIST → INMETRO → Laboratório'),

-- ISO 45001 Standards
('Calibrador Acústico', 'ISO_45001', 'Safety_Noise', 'Calibrador de nível sonoro', 'IEC → INMETRO → Laboratório'),
('Padrão Iluminância', 'ISO_45001', 'Safety_Illuminance', 'Lâmpada padrão certificada', 'CIE → INMETRO → Laboratório'),
('Padrão Gases Tóxicos', 'ISO_45001', 'Safety_Gas', 'Misturas certificadas CO, H2S, O2', 'NIST → INMETRO → Laboratório'),
('Padrão Vibração', 'ISO_45001', 'Safety_Vibration', 'Excitador de vibração calibrado', 'ISO → INMETRO → Laboratório');

-- 6. Atualizar tabela calibrations para incluir campos específicos
ALTER TABLE calibrations 
ADD COLUMN applicable_standard text DEFAULT 'ISO_9001',
ADD COLUMN environmental_conditions jsonb DEFAULT NULL,
ADD COLUMN safety_conditions jsonb DEFAULT NULL,
ADD COLUMN legal_requirement_ref text DEFAULT NULL;

-- 7. Criar tabela para frequências específicas por norma
CREATE TABLE IF NOT EXISTS calibration_frequencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_category text NOT NULL,
  applicable_standard text NOT NULL,
  frequency_days integer NOT NULL,
  legal_requirement text,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(equipment_category, applicable_standard)
);

-- 8. Inserir frequências padrão por norma e categoria
INSERT INTO calibration_frequencies (equipment_category, applicable_standard, frequency_days, legal_requirement, notes) VALUES
-- ISO 14001 Frequencies
('Environmental_pH', 'ISO_14001', 180, 'Licença Ambiental', 'Conforme programa de monitoramento'),
('Environmental_Gas', 'ISO_14001', 365, 'CONAMA 382/2006', 'Monitoramento de emissões'),
('Environmental_Flow', 'ISO_14001', 365, 'Licença Ambiental', 'Medição de efluentes'),
('Environmental_Noise', 'ISO_14001', 365, 'NBR 10151', 'Monitoramento de ruído ambiental'),
('Environmental_Air_Quality', 'ISO_14001', 180, 'CONAMA 491/2018', 'Qualidade do ar ambiente'),

-- ISO 45001 Frequencies  
('Safety_Noise', 'ISO_45001', 365, 'NR-15 Anexo 1', 'Avaliação de exposição ao ruído'),
('Safety_Illuminance', 'ISO_45001', 365, 'NR-17', 'Condições de iluminamento'),
('Safety_Gas', 'ISO_45001', 180, 'NR-15 Anexo 11', 'Agentes químicos'),
('Safety_Vibration', 'ISO_45001', 365, 'NR-15 Anexo 8', 'Avaliação de vibração'),
('Safety_Radiation', 'ISO_45001', 180, 'NR-32', 'Monitoramento radiológico');

-- 9. Criar índices adicionais
CREATE INDEX idx_calibrations_applicable_standard ON calibrations (applicable_standard);
CREATE INDEX idx_calibration_frequencies_standard ON calibration_frequencies (applicable_standard);
