
-- This is a reference for the SQL stored procedures needed
-- You should execute these in your Supabase SQL editor

-- 1. Procedure to get users
CREATE OR REPLACE FUNCTION get_users()
RETURNS SETOF users_auth
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT * FROM users_auth
  ORDER BY created_at DESC;
END;
$$;

-- 2. Procedure to get user permissions
CREATE OR REPLACE FUNCTION get_user_permissions(user_id_param UUID)
RETURNS SETOF user_permissions
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT * FROM user_permissions
  WHERE user_id = user_id_param;
END;
$$;

-- 3. Procedure to get deletion logs with user info
CREATE OR REPLACE FUNCTION get_deletion_logs()
RETURNS TABLE (
  id UUID,
  user_id UUID,
  table_name TEXT,
  record_id TEXT,
  record_data JSONB,
  reason TEXT,
  created_at TIMESTAMPTZ,
  users_auth JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    dl.id,
    dl.user_id,
    dl.table_name,
    dl.record_id,
    dl.record_data,
    dl.reason,
    dl.created_at,
    jsonb_build_object(
      'username', u.username,
      'email', u.email
    ) as users_auth
  FROM 
    deletion_log dl
  LEFT JOIN 
    users_auth u ON dl.user_id = u.id
  ORDER BY 
    dl.created_at DESC;
END;
$$;

-- 4. Procedure to update user permissions
CREATE OR REPLACE FUNCTION update_user_permission(
  user_id_param UUID,
  module_key_param TEXT,
  access_param TEXT,
  elaborador_param BOOLEAN,
  revisor_param BOOLEAN,
  aprovador_param BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  perm_exists BOOLEAN;
BEGIN
  -- Check if permission exists
  SELECT EXISTS(
    SELECT 1 FROM user_permissions
    WHERE user_id = user_id_param AND module_key = module_key_param
  ) INTO perm_exists;
  
  IF perm_exists THEN
    -- Update existing
    UPDATE user_permissions
    SET 
      access = access_param,
      elaborador = elaborador_param,
      revisor = revisor_param,
      aprovador = aprovador_param,
      updated_at = NOW()
    WHERE 
      user_id = user_id_param AND 
      module_key = module_key_param;
  ELSE
    -- Insert new
    INSERT INTO user_permissions (
      user_id, module_key, access, elaborador, revisor, aprovador, created_at, updated_at
    ) VALUES (
      user_id_param, module_key_param, access_param, elaborador_param, revisor_param, aprovador_param, NOW(), NOW()
    );
  END IF;
END;
$$;

-- 5. Procedure to insert a non-conformity with proper array handling
CREATE OR REPLACE FUNCTION insert_non_conformity_v2(data_json JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_id UUID;
  result JSONB;
BEGIN
  -- Insert directly into non_conformities table bypassing RLS and foreign key checks
  INSERT INTO non_conformities (
    code,
    title,
    description,
    type,
    area,
    origin,
    origin_details,
    status,
    priority,
    registration_date,
    occurrence_date,
    progress,
    created_by,
    responsible_for_analysis,
    followers,
    assigned_to,
    root_cause_category,
    root_cause_description,
    action_plan_description,
    created_at,
    updated_at
  ) VALUES (
    data_json->>'code',
    data_json->>'title',
    data_json->>'description',
    data_json->>'type',
    data_json->>'area',
    data_json->>'origin',
    data_json->>'origin_details',
    data_json->>'status',
    data_json->>'priority',
    (data_json->>'registration_date')::TIMESTAMP WITH TIME ZONE,
    (data_json->>'occurrence_date')::TIMESTAMP WITH TIME ZONE,
    (data_json->>'progress')::INTEGER,
    (data_json->>'created_by')::UUID,
    (SELECT array_agg(x::UUID) FROM jsonb_array_elements_text(data_json->'responsible_for_analysis') AS x),
    (SELECT array_agg(x::UUID) FROM jsonb_array_elements_text(data_json->'followers') AS x),
    (SELECT array_agg(x::UUID) FROM jsonb_array_elements_text(data_json->'assigned_to') AS x),
    data_json->>'root_cause_category',
    data_json->>'root_cause_description',
    data_json->>'action_plan_description',
    NOW(),
    NOW()
  )
  RETURNING id INTO new_id;
  
  SELECT JSONB_BUILD_OBJECT(
    'success', TRUE,
    'id', new_id,
    'message', 'Non-conformity created successfully'
  ) INTO result;
  
  RETURN result;
END;
$$;
