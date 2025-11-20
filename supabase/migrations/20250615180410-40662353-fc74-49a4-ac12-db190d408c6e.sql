
-- Fase 1: Expansão do Modelo de Dados

-- Adicionar campos à tabela competence_profiles
ALTER TABLE competence_profiles 
ADD COLUMN IF NOT EXISTS applicable_standards TEXT[] DEFAULT ARRAY['ISO_9001'],
ADD COLUMN IF NOT EXISTS competence_category TEXT DEFAULT 'technical',
ADD COLUMN IF NOT EXISTS is_mandatory_legal BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS recertification_period INTEGER DEFAULT NULL;

-- Adicionar campos à tabela required_skills
ALTER TABLE required_skills 
ADD COLUMN IF NOT EXISTS standard_specific TEXT DEFAULT 'ISO_9001',
ADD COLUMN IF NOT EXISTS skill_category TEXT DEFAULT 'operational',
ADD COLUMN IF NOT EXISTS requires_external_certification BOOLEAN DEFAULT FALSE;

-- Adicionar campos à tabela employees para conscientização
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS education_level TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS awareness_14001_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
ADD COLUMN IF NOT EXISTS awareness_45001_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
ADD COLUMN IF NOT EXISTS awareness_14001_status TEXT DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS awareness_45001_status TEXT DEFAULT 'pending';

-- Criar tabela para requisitos legais de treinamento
CREATE TABLE IF NOT EXISTS legal_training_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_name TEXT NOT NULL,
  legal_reference TEXT NOT NULL, -- Ex: NR-10, NR-33, etc.
  applicable_functions TEXT[] DEFAULT ARRAY[]::TEXT[],
  recertification_period INTEGER NOT NULL, -- em meses
  requires_external_certification BOOLEAN DEFAULT FALSE,
  standard TEXT NOT NULL, -- ISO_14001, ISO_45001
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela para certificações externas dos colaboradores
CREATE TABLE IF NOT EXISTS employee_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id),
  certification_name TEXT NOT NULL,
  certification_number TEXT,
  issuing_body TEXT NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE,
  file_url TEXT,
  status TEXT DEFAULT 'valid', -- valid, expired, pending_renewal
  related_legal_requirement UUID REFERENCES legal_training_requirements(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adicionar campos à tabela training_plans para suporte às novas normas
ALTER TABLE training_plans 
ADD COLUMN IF NOT EXISTS applicable_standard TEXT DEFAULT 'ISO_9001',
ADD COLUMN IF NOT EXISTS training_category TEXT DEFAULT 'operational',
ADD COLUMN IF NOT EXISTS is_awareness_training BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS legal_requirement_id UUID REFERENCES legal_training_requirements(id);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_employees_awareness_14001 ON employees(awareness_14001_status, awareness_14001_date);
CREATE INDEX IF NOT EXISTS idx_employees_awareness_45001 ON employees(awareness_45001_status, awareness_45001_date);
CREATE INDEX IF NOT EXISTS idx_employee_certifications_expiry ON employee_certifications(expiry_date, status);
CREATE INDEX IF NOT EXISTS idx_training_plans_standard ON training_plans(applicable_standard);

-- Criar triggers para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_legal_training_requirements_updated_at 
    BEFORE UPDATE ON legal_training_requirements 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employee_certifications_updated_at 
    BEFORE UPDATE ON employee_certifications 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
