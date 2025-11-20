-- Criar extensão unaccent se não estiver habilitada
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Função para gerar URL personalizada
CREATE OR REPLACE FUNCTION generate_custom_url(nome_fantasia TEXT)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  base_url TEXT;
  final_url TEXT;
  counter INTEGER := 0;
BEGIN
  -- Converter para minúsculas, remover acentos e substituir espaços por hífens
  base_url := lower(unaccent(nome_fantasia));
  base_url := regexp_replace(base_url, '[^a-z0-9]+', '-', 'g');
  base_url := trim(both '-' from base_url);
  
  final_url := base_url;
  
  -- Verificar se a URL já existe e adicionar contador se necessário
  WHILE EXISTS (SELECT 1 FROM clients WHERE url_personalizada = final_url) LOOP
    counter := counter + 1;
    final_url := base_url || '-' || counter;
  END LOOP;
  
  RETURN final_url;
END;
$$;

-- Função corrigida para registrar cliente completo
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
  p_url_personalizada TEXT DEFAULT NULL, -- Novo parâmetro adicionado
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
  -- Usar URL personalizada fornecida ou gerar uma nova
  IF p_url_personalizada IS NOT NULL AND p_url_personalizada != '' THEN
    custom_url := p_url_personalizada;
    -- Verificar se já existe
    IF EXISTS (SELECT 1 FROM clients WHERE url_personalizada = custom_url) THEN
      RETURN json_build_object(
        'success', FALSE,
        'message', 'URL personalizada já está em uso'
      );
    END IF;
  ELSE
    custom_url := generate_custom_url(p_nome_fantasia);
  END IF;
  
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