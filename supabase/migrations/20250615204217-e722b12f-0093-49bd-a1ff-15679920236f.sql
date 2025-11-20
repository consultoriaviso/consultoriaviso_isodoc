
-- Migração para expansão multi-standard do módulo de manutenção

-- 1. Expandir tabela maintenance_equipment para suportar multi-standard
ALTER TABLE maintenance_equipment 
ADD COLUMN applicable_standards text[] DEFAULT ARRAY['ISO_9001'],
ADD COLUMN criticality_by_standard jsonb DEFAULT '{"ISO_9001": "medium"}',
ADD COLUMN environmental_fields jsonb DEFAULT NULL,
ADD COLUMN safety_fields jsonb DEFAULT NULL,
ADD COLUMN equipment_type text DEFAULT 'general',
ADD COLUMN legal_requirement_ref text DEFAULT NULL;

-- 2. Expandir tabela maintenance_records para campos específicos por norma
ALTER TABLE maintenance_records
ADD COLUMN applicable_standard text DEFAULT 'ISO_9001',
ADD COLUMN environmental_conditions jsonb DEFAULT NULL,
ADD COLUMN safety_conditions jsonb DEFAULT NULL,
ADD COLUMN legal_compliance_notes text DEFAULT NULL,
ADD COLUMN operational_controls jsonb DEFAULT NULL;

-- 3. Criar tabela para equipamentos específicos por norma com frequências legais
CREATE TABLE IF NOT EXISTS maintenance_frequencies_by_standard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_type text NOT NULL,
  applicable_standard text NOT NULL,
  frequency_days integer NOT NULL,
  legal_requirement text,
  criticality_level text NOT NULL,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(equipment_type, applicable_standard, criticality_level)
);

-- 4. Criar tabela para controles operacionais específicos
CREATE TABLE IF NOT EXISTS maintenance_operational_controls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  maintenance_record_id uuid REFERENCES maintenance_records(id) ON DELETE CASCADE,
  control_type text NOT NULL, -- 'safety', 'environmental', 'legal'
  control_description text NOT NULL,
  responsible_person text,
  compliance_status text DEFAULT 'pending',
  verification_date timestamp with time zone,
  notes text,
  created_at timestamp with time zone DEFAULT now()
);

-- 5. Criar tabela para materiais específicos por norma
CREATE TABLE IF NOT EXISTS maintenance_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id uuid REFERENCES maintenance_equipment(id) ON DELETE CASCADE,
  material_name text NOT NULL,
  material_type text NOT NULL, -- 'hazardous', 'safety_critical', 'environmental'
  applicable_standard text NOT NULL,
  handling_requirements text,
  disposal_requirements text,
  safety_data_sheet_url text,
  created_at timestamp with time zone DEFAULT now()
);

-- 6. Inserir frequências padrão por norma e tipo de equipamento
INSERT INTO maintenance_frequencies_by_standard (equipment_type, applicable_standard, frequency_days, legal_requirement, criticality_level, notes) VALUES
-- ISO 14001 Environmental Equipment
('environmental_treatment', 'ISO_14001', 90, 'Licença Ambiental', 'critical_legal', 'Conforme cronograma de licença'),
('environmental_monitoring', 'ISO_14001', 180, 'CONAMA 357/2005', 'critical_environmental', 'Equipamentos de monitoramento contínuo'),
('environmental_control', 'ISO_14001', 30, 'Licença de Operação', 'critical_legal', 'Sistemas de controle de emissões'),
('waste_management', 'ISO_14001', 60, 'PNRS Lei 12.305/2010', 'critical_environmental', 'Equipamentos de gestão de resíduos'),

-- ISO 45001 Safety Equipment  
('safety_ventilation', 'ISO_45001', 30, 'NR-15', 'critical_vital', 'Sistemas de ventilação industrial'),
('safety_detection', 'ISO_45001', 90, 'NR-32', 'critical_vital', 'Detectores de gases tóxicos'),
('safety_fire', 'ISO_45001', 180, 'NR-23', 'critical_vital', 'Sistemas de combate a incêndio'),
('safety_emergency', 'ISO_45001', 30, 'NR-33', 'critical_vital', 'Equipamentos de emergência'),
('safety_protection', 'ISO_45001', 60, 'NR-12', 'critical_operational', 'Equipamentos de proteção coletiva'),

-- ISO 9001 Quality Equipment (manter existentes)
('quality_mechanical', 'ISO_9001', 365, 'ISO 9001:2015', 'medium', 'Equipamentos mecânicos gerais'),
('quality_electrical', 'ISO_9001', 180, 'ISO 9001:2015', 'high', 'Equipamentos elétricos críticos'),
('quality_thermal', 'ISO_9001', 365, 'ISO 9001:2015', 'medium', 'Equipamentos térmicos');

-- 7. Criar índices para melhor performance
CREATE INDEX idx_maintenance_equipment_standards ON maintenance_equipment USING GIN (applicable_standards);
CREATE INDEX idx_maintenance_equipment_type ON maintenance_equipment (equipment_type);
CREATE INDEX idx_maintenance_records_standard ON maintenance_records (applicable_standard);
CREATE INDEX idx_maintenance_frequencies_standard ON maintenance_frequencies_by_standard (applicable_standard);
CREATE INDEX idx_maintenance_controls_type ON maintenance_operational_controls (control_type);

-- 8. Atualizar constraint de equipment_type para incluir novos tipos
ALTER TABLE maintenance_equipment DROP CONSTRAINT IF EXISTS maintenance_equipment_equipment_type_check;
ALTER TABLE maintenance_equipment ADD CONSTRAINT maintenance_equipment_equipment_type_check 
CHECK (equipment_type IN (
  'general', 'mechanical', 'electrical', 'thermal',
  'environmental_treatment', 'environmental_monitoring', 'environmental_control', 
  'environmental_collection', 'waste_management', 'energy_efficiency',
  'safety_ventilation', 'safety_detection', 'safety_fire', 'safety_emergency', 
  'safety_protection', 'safety_lighting', 'safety_ergonomic', 'safety_rescue'
));

-- 9. Criar função para calcular próxima manutenção baseada em frequência legal
CREATE OR REPLACE FUNCTION calculate_next_maintenance_date(
  equipment_type_param text,
  standard_param text,
  criticality_param text,
  last_maintenance_date timestamp with time zone
) RETURNS timestamp with time zone AS $$
DECLARE
  frequency_days integer;
  next_date timestamp with time zone;
BEGIN
  -- Buscar frequência específica para o tipo e norma
  SELECT frequency_days INTO frequency_days
  FROM maintenance_frequencies_by_standard
  WHERE equipment_type = equipment_type_param
    AND applicable_standard = standard_param
    AND criticality_level = criticality_param;
  
  -- Se não encontrar frequência específica, usar padrão de 365 dias
  IF frequency_days IS NULL THEN
    frequency_days := 365;
  END IF;
  
  -- Calcular próxima data
  next_date := COALESCE(last_maintenance_date, now()) + (frequency_days || ' days')::interval;
  
  RETURN next_date;
END;
$$ LANGUAGE plpgsql;

-- 10. Criar trigger para atualizar automaticamente next_maintenance_date
CREATE OR REPLACE FUNCTION update_next_maintenance_date()
RETURNS TRIGGER AS $$
BEGIN
  -- Atualizar next_maintenance_date baseado na frequência legal
  NEW.next_maintenance_date := calculate_next_maintenance_date(
    NEW.equipment_type,
    COALESCE((NEW.applicable_standards)[1], 'ISO_9001'),
    COALESCE((NEW.criticality_by_standard->>(NEW.applicable_standards)[1]), 'medium'),
    NEW.last_maintenance_date
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_next_maintenance_date
  BEFORE INSERT OR UPDATE ON maintenance_equipment
  FOR EACH ROW
  EXECUTE FUNCTION update_next_maintenance_date();
