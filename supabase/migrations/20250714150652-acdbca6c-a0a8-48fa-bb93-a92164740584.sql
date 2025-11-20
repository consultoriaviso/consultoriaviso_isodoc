-- FASE 1: Reestruturação para Sistema Multiempresa (Corrigida)

-- 1. Criar tabela de organizações (grupos empresariais)
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Criar estrutura hierárquica de empresas
CREATE TABLE IF NOT EXISTS company_hierarchy (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES company(id) ON DELETE CASCADE,
  parent_company_id UUID REFERENCES company(id) ON DELETE CASCADE,
  company_type TEXT NOT NULL DEFAULT 'subsidiary' CHECK (company_type IN ('headquarters', 'subsidiary', 'branch')),
  region TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(organization_id, company_id)
);

-- 3. Adicionar organization_id à tabela company existente
ALTER TABLE company 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_type TEXT DEFAULT 'headquarters' CHECK (company_type IN ('headquarters', 'subsidiary', 'branch')),
ADD COLUMN IF NOT EXISTS parent_company_id UUID REFERENCES company(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS region TEXT,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- 4. Criar tabela de acesso dos usuários às organizações
CREATE TABLE IF NOT EXISTS user_organization_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users_auth(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  access_level TEXT NOT NULL DEFAULT 'read' CHECK (access_level IN ('read', 'write', 'admin', 'master')),
  specific_companies UUID[], -- IDs das empresas específicas (NULL = todas)
  regions TEXT[], -- Regiões específicas (NULL = todas)
  granted_by UUID REFERENCES users_auth(id),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, organization_id)
);

-- 5. Adicionar organization_id às principais tabelas de dados
ALTER TABLE users_auth 
ADD COLUMN IF NOT EXISTS primary_organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL;

-- Tabelas que precisam de organization_id e company_id
ALTER TABLE non_conformities 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

ALTER TABLE change_requests 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

ALTER TABLE customer_requirements 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

ALTER TABLE indicators 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

-- Para equipment, vamos adicionar também updated_at primeiro
ALTER TABLE equipment 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

ALTER TABLE maintenance_equipment 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

ALTER TABLE customer_satisfaction_surveys 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES company(id) ON DELETE SET NULL;

-- 6. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_company_hierarchy_org ON company_hierarchy(organization_id);
CREATE INDEX IF NOT EXISTS idx_company_hierarchy_company ON company_hierarchy(company_id);
CREATE INDEX IF NOT EXISTS idx_company_hierarchy_parent ON company_hierarchy(parent_company_id);
CREATE INDEX IF NOT EXISTS idx_user_org_access_user ON user_organization_access(user_id);
CREATE INDEX IF NOT EXISTS idx_user_org_access_org ON user_organization_access(organization_id);
CREATE INDEX IF NOT EXISTS idx_company_organization ON company(organization_id);

-- Índices para as tabelas de dados
CREATE INDEX IF NOT EXISTS idx_non_conformities_org ON non_conformities(organization_id);
CREATE INDEX IF NOT EXISTS idx_non_conformities_company ON non_conformities(company_id);
CREATE INDEX IF NOT EXISTS idx_change_requests_org ON change_requests(organization_id);
CREATE INDEX IF NOT EXISTS idx_change_requests_company ON change_requests(company_id);
CREATE INDEX IF NOT EXISTS idx_customer_requirements_org ON customer_requirements(organization_id);
CREATE INDEX IF NOT EXISTS idx_customer_requirements_company ON customer_requirements(company_id);
CREATE INDEX IF NOT EXISTS idx_indicators_org ON indicators(organization_id);
CREATE INDEX IF NOT EXISTS idx_indicators_company ON indicators(company_id);
CREATE INDEX IF NOT EXISTS idx_documents_org ON documents(organization_id);
CREATE INDEX IF NOT EXISTS idx_documents_company ON documents(company_id);
CREATE INDEX IF NOT EXISTS idx_equipment_org ON equipment(organization_id);
CREATE INDEX IF NOT EXISTS idx_equipment_company ON equipment(company_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_equipment_org ON maintenance_equipment(organization_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_equipment_company ON maintenance_equipment(company_id);
CREATE INDEX IF NOT EXISTS idx_employees_org ON employees(organization_id);
CREATE INDEX IF NOT EXISTS idx_employees_company ON employees(company_id);

-- 7. Funções para gerenciamento multiempresa
CREATE OR REPLACE FUNCTION get_user_organizations(user_id_param UUID)
RETURNS TABLE(
  organization_id UUID,
  organization_name TEXT,
  access_level TEXT,
  companies JSONB
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT 
    o.id,
    o.name,
    uoa.access_level,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', c.id,
          'nome_fantasia', c.nome_fantasia,
          'company_type', ch.company_type,
          'region', ch.region
        )
      ) FILTER (WHERE c.id IS NOT NULL),
      '[]'::jsonb
    ) as companies
  FROM organizations o
  JOIN user_organization_access uoa ON o.id = uoa.organization_id
  LEFT JOIN company_hierarchy ch ON o.id = ch.organization_id
  LEFT JOIN company c ON ch.company_id = c.id
  WHERE uoa.user_id = user_id_param 
    AND uoa.is_active = TRUE
    AND o.status = 'active'
  GROUP BY o.id, o.name, uoa.access_level
  ORDER BY o.name;
END;
$$;

CREATE OR REPLACE FUNCTION get_company_hierarchy(organization_id_param UUID)
RETURNS TABLE(
  company_id UUID,
  company_name TEXT,
  parent_id UUID,
  company_type TEXT,
  region TEXT,
  level INTEGER
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  WITH RECURSIVE company_tree AS (
    -- Base case: headquarters (companies without parent)
    SELECT 
      ch.company_id,
      c.nome_fantasia,
      ch.parent_company_id,
      ch.company_type,
      ch.region,
      0 as level
    FROM company_hierarchy ch
    JOIN company c ON ch.company_id = c.id
    WHERE ch.organization_id = organization_id_param 
      AND ch.parent_company_id IS NULL
      AND ch.is_active = TRUE
    
    UNION ALL
    
    -- Recursive case: subsidiaries and branches
    SELECT 
      ch.company_id,
      c.nome_fantasia,
      ch.parent_company_id,
      ch.company_type,
      ch.region,
      ct.level + 1
    FROM company_hierarchy ch
    JOIN company c ON ch.company_id = c.id
    JOIN company_tree ct ON ch.parent_company_id = ct.company_id
    WHERE ch.organization_id = organization_id_param 
      AND ch.is_active = TRUE
  )
  SELECT * FROM company_tree ORDER BY level, company_name;
END;
$$;

-- 8. Triggers para atualização automática
CREATE OR REPLACE FUNCTION update_updated_at_multiempresa()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_organizations_updated_at
    BEFORE UPDATE ON organizations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_multiempresa();

CREATE TRIGGER update_company_hierarchy_updated_at
    BEFORE UPDATE ON company_hierarchy
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_multiempresa();

CREATE TRIGGER update_user_organization_access_updated_at
    BEFORE UPDATE ON user_organization_access
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_multiempresa();

-- Trigger para equipment agora que tem updated_at
CREATE TRIGGER update_equipment_updated_at
    BEFORE UPDATE ON equipment
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_multiempresa();

-- 9. RLS Policies básicas
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_hierarchy ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_organization_access ENABLE ROW LEVEL SECURITY;

-- Políticas para organizations
CREATE POLICY "Users can view organizations they have access to" ON organizations
  FOR SELECT USING (
    id IN (
      SELECT organization_id 
      FROM user_organization_access 
      WHERE user_id = auth.uid() AND is_active = TRUE
    )
  );

-- Políticas para company_hierarchy
CREATE POLICY "Users can view company hierarchy of their organizations" ON company_hierarchy
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id 
      FROM user_organization_access 
      WHERE user_id = auth.uid() AND is_active = TRUE
    )
  );

-- Políticas para user_organization_access
CREATE POLICY "Users can view their own organization access" ON user_organization_access
  FOR SELECT USING (user_id = auth.uid());

-- Admins podem gerenciar acessos de usuários
CREATE POLICY "Admins can manage user organization access" ON user_organization_access
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_organization_access uoa
      WHERE uoa.user_id = auth.uid() 
        AND uoa.access_level IN ('admin', 'master')
        AND uoa.is_active = TRUE
    )
  );

-- 10. Migração segura dos dados existentes
DO $$
DECLARE
  default_org_id UUID;
  company_record RECORD;
  user_record RECORD;
BEGIN
  -- Criar organização padrão se não existir
  INSERT INTO organizations (name, code, description)
  VALUES ('Organização Principal', 'ORG_001', 'Organização criada durante migração multiempresa')
  ON CONFLICT (code) DO NOTHING;
  
  -- Pegar o ID da organização padrão
  SELECT id INTO default_org_id FROM organizations WHERE code = 'ORG_001';
  
  -- Atualizar todas as empresas existentes para a organização padrão
  UPDATE company 
  SET organization_id = default_org_id,
      company_type = 'headquarters'
  WHERE organization_id IS NULL;
  
  -- Criar hierarquia para empresas existentes
  FOR company_record IN 
    SELECT id FROM company WHERE organization_id = default_org_id
  LOOP
    INSERT INTO company_hierarchy (organization_id, company_id, company_type)
    VALUES (default_org_id, company_record.id, 'headquarters')
    ON CONFLICT (organization_id, company_id) DO NOTHING;
  END LOOP;
  
  -- Dar acesso master a todos os usuários masters existentes
  FOR user_record IN 
    SELECT id FROM users_auth WHERE role = 'master' AND active = TRUE
  LOOP
    UPDATE users_auth 
    SET primary_organization_id = default_org_id 
    WHERE id = user_record.id AND primary_organization_id IS NULL;
    
    INSERT INTO user_organization_access (user_id, organization_id, access_level)
    VALUES (user_record.id, default_org_id, 'master')
    ON CONFLICT (user_id, organization_id) DO UPDATE SET access_level = 'master';
  END LOOP;
  
  -- Dar acesso admin a usuários admin
  FOR user_record IN 
    SELECT id FROM users_auth WHERE role = 'admin' AND active = TRUE
  LOOP
    UPDATE users_auth 
    SET primary_organization_id = default_org_id 
    WHERE id = user_record.id AND primary_organization_id IS NULL;
    
    INSERT INTO user_organization_access (user_id, organization_id, access_level)
    VALUES (user_record.id, default_org_id, 'admin')
    ON CONFLICT (user_id, organization_id) DO UPDATE SET access_level = 'admin';
  END LOOP;
  
  -- Atualizar dados existentes com organização e empresa padrão
  -- Desabilitar triggers temporariamente para evitar conflitos
  SET session_replication_role = replica;
  
  UPDATE non_conformities 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE change_requests 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE customer_requirements 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE indicators 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE documents 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE equipment 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE maintenance_equipment 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE employees 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  UPDATE customer_satisfaction_surveys 
  SET organization_id = default_org_id,
      company_id = (SELECT id FROM company WHERE organization_id = default_org_id LIMIT 1)
  WHERE organization_id IS NULL;
  
  -- Reabilitar triggers
  SET session_replication_role = DEFAULT;
  
END $$;