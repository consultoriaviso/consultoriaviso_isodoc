
-- Modificar a tabela clients para incluir os novos campos
ALTER TABLE clients ADD COLUMN IF NOT EXISTS nome_fantasia TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS cnpj TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS endereco_logradouro TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS endereco_numero TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS endereco_complemento TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS endereco_bairro TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS endereco_cidade TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS endereco_estado TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS endereco_cep TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS url_personalizada TEXT UNIQUE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS plano TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS data_vencimento DATE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS usuarios_liberados INTEGER DEFAULT 1;

-- Criar tabela para contatos dos clientes
CREATE TABLE IF NOT EXISTS client_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT NOT NULL,
  cargo TEXT,
  is_master BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela para planos de assinatura
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL UNIQUE,
  usuarios_inclusos INTEGER NOT NULL,
  preco_mensal DECIMAL(10,2),
  descricao TEXT,
  ativo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir planos básicos se não existirem
INSERT INTO subscription_plans (nome, usuarios_inclusos, preco_mensal, descricao) 
VALUES 
  ('Basic', 5, 99.90, 'Plano básico com 5 usuários'),
  ('Standard', 15, 199.90, 'Plano padrão com 15 usuários'),
  ('Premium', 50, 399.90, 'Plano premium com 50 usuários'),
  ('Enterprise', 100, 799.90, 'Plano empresarial com 100 usuários')
ON CONFLICT (nome) DO NOTHING;

-- Criar função para gerar URL personalizada
CREATE OR REPLACE FUNCTION generate_custom_url(nome_fantasia TEXT)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  base_url TEXT;
  counter INTEGER := 0;
  final_url TEXT;
BEGIN
  -- Converter nome fantasia para URL amigável (slug)
  base_url := lower(regexp_replace(
    regexp_replace(
      unaccent(nome_fantasia), 
      '[^a-zA-Z0-9\s-]', '', 'g'
    ), 
    '\s+', '-', 'g'
  ));
  
  final_url := base_url;
  
  -- Verificar se a URL já existe e adicionar número se necessário
  WHILE EXISTS (SELECT 1 FROM clients WHERE url_personalizada = final_url) LOOP
    counter := counter + 1;
    final_url := base_url || '-' || counter;
  END LOOP;
  
  RETURN final_url;
END;
$$;

-- Criar função para registrar cliente completo
CREATE OR REPLACE FUNCTION register_complete_client(
  p_name TEXT,
  p_nome_fantasia TEXT,
  p_cnpj TEXT,
  p_company_name TEXT DEFAULT NULL,
  p_endereco_logradouro TEXT DEFAULT NULL,
  p_endereco_numero TEXT DEFAULT NULL,
  p_endereco_complemento TEXT DEFAULT NULL,
  p_endereco_bairro TEXT DEFAULT NULL,
  p_endereco_cidade TEXT DEFAULT NULL,
  p_endereco_estado TEXT DEFAULT NULL,
  p_endereco_cep TEXT DEFAULT NULL,
  p_plano TEXT DEFAULT 'Basic',
  p_data_vencimento DATE DEFAULT NULL,
  p_contacts JSONB DEFAULT '[]'::jsonb
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_client_id UUID;
  contact_item JSONB;
  usuarios_plano INTEGER;
  custom_url TEXT;
BEGIN
  -- Gerar URL personalizada
  custom_url := generate_custom_url(p_nome_fantasia);
  
  -- Buscar quantidade de usuários do plano
  SELECT usuarios_inclusos INTO usuarios_plano 
  FROM subscription_plans 
  WHERE nome = p_plano AND ativo = TRUE;
  
  IF usuarios_plano IS NULL THEN
    usuarios_plano := 5; -- Default para Basic
  END IF;
  
  -- Inserir cliente
  INSERT INTO clients (
    name,
    nome_fantasia,
    cnpj,
    company_name,
    endereco_logradouro,
    endereco_numero,
    endereco_complemento,
    endereco_bairro,
    endereco_cidade,
    endereco_estado,
    endereco_cep,
    url_personalizada,
    plano,
    data_vencimento,
    usuarios_liberados,
    status
  ) VALUES (
    p_name,
    p_nome_fantasia,
    p_cnpj,
    COALESCE(p_company_name, p_nome_fantasia),
    p_endereco_logradouro,
    p_endereco_numero,
    p_endereco_complemento,
    p_endereco_bairro,
    p_endereco_cidade,
    p_endereco_estado,
    p_endereco_cep,
    custom_url,
    p_plano,
    p_data_vencimento,
    usuarios_plano,
    'active'
  ) RETURNING id INTO new_client_id;
  
  -- Inserir contatos
  FOR contact_item IN SELECT * FROM jsonb_array_elements(p_contacts)
  LOOP
    INSERT INTO client_contacts (
      client_id,
      nome,
      telefone,
      email,
      cargo,
      is_master
    ) VALUES (
      new_client_id,
      contact_item->>'nome',
      contact_item->>'telefone',
      contact_item->>'email',
      contact_item->>'cargo',
      (contact_item->>'is_master')::boolean
    );
  END LOOP;
  
  RETURN json_build_object(
    'success', TRUE,
    'client_id', new_client_id,
    'url_personalizada', 'isodoc.com.br/' || custom_url
  );
  
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object(
    'success', FALSE,
    'message', SQLERRM
  );
END;
$$;

-- Habilitar extensão unaccent se não estiver habilitada (para geração de URLs)
CREATE EXTENSION IF NOT EXISTS unaccent;
