
-- This is a separate file for the custom stored procedures needed for the auth system
-- Create these stored procedures in your Supabase SQL editor

-- Create a custom procedure to get users
CREATE OR REPLACE FUNCTION get_users()
RETURNS SETOF json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT json_agg(
    json_build_object(
      'id', id,
      'username', username,
      'email', email,
      'role', role,
      'active', active,
      'created_at', created_at,
      'updated_at', updated_at
    )
  )
  FROM users_auth;
END;
$$;

-- Create a custom procedure to get user permissions
CREATE OR REPLACE FUNCTION get_user_permissions(user_id_param UUID)
RETURNS SETOF json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT json_agg(
    json_build_object(
      'id', id,
      'user_id', user_id,
      'module_key', module_key,
      'access', access,
      'elaborador', elaborador,
      'revisor', revisor,
      'aprovador', aprovador,
      'created_at', created_at,
      'updated_at', updated_at
    )
  )
  FROM user_permissions
  WHERE user_id = user_id_param;
END;
$$;

-- Create a custom procedure to get deletion logs with user info
CREATE OR REPLACE FUNCTION get_deletion_logs()
RETURNS SETOF json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT json_agg(
    json_build_object(
      'id', dl.id,
      'user_id', dl.user_id,
      'table_name', dl.table_name,
      'record_id', dl.record_id,
      'record_data', dl.record_data,
      'reason', dl.reason,
      'created_at', dl.created_at,
      'users_auth', CASE 
        WHEN u.id IS NOT NULL THEN
          json_build_object(
            'username', u.username,
            'email', u.email
          )
        ELSE NULL
      END
    )
  )
  FROM deletion_log dl
  LEFT JOIN users_auth u ON dl.user_id = u.id
  ORDER BY dl.created_at DESC;
END;
$$;

-- Create a custom procedure to update user permissions
CREATE OR REPLACE FUNCTION update_user_permission(
  user_id_param UUID,
  module_key_param TEXT,
  access_param TEXT,
  elaborador_param BOOLEAN,
  revisor_param BOOLEAN,
  aprovador_param BOOLEAN
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  perm_exists BOOLEAN;
  result json;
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
      
    SELECT json_build_object(
      'success', true,
      'message', 'Permission updated'
    ) INTO result;
  ELSE
    -- Insert new
    INSERT INTO user_permissions (
      user_id, module_key, access, elaborador, revisor, aprovador, created_at, updated_at
    ) VALUES (
      user_id_param, module_key_param, access_param, elaborador_param, revisor_param, aprovador_param, NOW(), NOW()
    );
    
    SELECT json_build_object(
      'success', true,
      'message', 'Permission created'
    ) INTO result;
  END IF;
  
  RETURN result;
END;
$$;

-- Create a custom procedure to log login attempts
CREATE OR REPLACE FUNCTION log_login_attempt(
  email_param TEXT,
  successful_param BOOLEAN,
  ip_address_param TEXT,
  user_agent_param TEXT
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  result json;
BEGIN
  INSERT INTO login_attempts (
    email, successful, ip_address, user_agent, created_at
  ) VALUES (
    email_param, successful_param, ip_address_param, user_agent_param, NOW()
  );
  
  SELECT json_build_object(
    'success', true,
    'message', 'Login attempt logged'
  ) INTO result;
  
  RETURN result;
END;
$$;

-- Create a custom procedure to check login attempts
CREATE OR REPLACE FUNCTION check_login_attempts(
  email_param TEXT,
  lockout_minutes INTEGER
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  attempt_count INTEGER;
  result json;
BEGIN
  SELECT COUNT(*)
  FROM login_attempts
  WHERE email = email_param
  AND successful = false
  AND created_at > NOW() - (lockout_minutes * INTERVAL '1 minute')
  INTO attempt_count;
  
  SELECT json_build_object(
    'count', attempt_count,
    'locked', (attempt_count >= 5)
  ) INTO result;
  
  RETURN result;
END;
$$;

-- Create a custom procedure to create or update a session
CREATE OR REPLACE FUNCTION create_session(
  user_id_param UUID,
  token_param TEXT,
  expires_at_param TIMESTAMPTZ,
  ip_address_param TEXT,
  user_agent_param TEXT
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  session_id UUID;
  result json;
BEGIN
  INSERT INTO sessions (
    user_id, token, expires_at, ip_address, user_agent, created_at
  ) VALUES (
    user_id_param, token_param, expires_at_param, ip_address_param, user_agent_param, NOW()
  )
  RETURNING id INTO session_id;
  
  SELECT json_build_object(
    'id', session_id,
    'success', true,
    'message', 'Session created'
  ) INTO result;
  
  RETURN result;
END;
$$;

-- Create a custom procedure to verify a user by email/password
CREATE OR REPLACE FUNCTION verify_user_credentials(
  email_param TEXT,
  password_hash_param TEXT
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  user_data users_auth%ROWTYPE;
  result json;
BEGIN
  SELECT *
  FROM users_auth
  WHERE email = email_param
  AND active = true
  INTO user_data;
  
  IF user_data.id IS NULL THEN
    SELECT json_build_object(
      'success', false,
      'message', 'User not found or inactive'
    ) INTO result;
    RETURN result;
  END IF;
  
  IF user_data.password_hash = password_hash_param THEN
    SELECT json_build_object(
      'success', true,
      'user_id', user_data.id,
      'username', user_data.username,
      'email', user_data.email,
      'role', user_data.role
    ) INTO result;
  ELSE
    SELECT json_build_object(
      'success', false,
      'message', 'Invalid credentials'
    ) INTO result;
  END IF;
  
  RETURN result;
END;
$$;

-- Create a custom procedure to verify a session token
CREATE OR REPLACE FUNCTION verify_session_token(
  token_param TEXT
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  session_data sessions%ROWTYPE;
  user_data users_auth%ROWTYPE;
  result json;
BEGIN
  SELECT *
  FROM sessions
  WHERE token = token_param
  AND expires_at > NOW()
  INTO session_data;
  
  IF session_data.id IS NULL THEN
    SELECT json_build_object(
      'success', false,
      'message', 'Session not found or expired'
    ) INTO result;
    RETURN result;
  END IF;
  
  SELECT *
  FROM users_auth
  WHERE id = session_data.user_id
  AND active = true
  INTO user_data;
  
  IF user_data.id IS NULL THEN
    SELECT json_build_object(
      'success', false,
      'message', 'User not found or inactive'
    ) INTO result;
    RETURN result;
  END IF;
  
  -- Get user permissions
  SELECT json_build_object(
    'success', true,
    'session_id', session_data.id,
    'user_id', user_data.id,
    'username', user_data.username,
    'email', user_data.email,
    'role', user_data.role,
    'expires_at', session_data.expires_at,
    'permissions', (
      SELECT json_object_agg(
        up.module_key, 
        json_build_object(
          'access', up.access,
          'roles', json_build_object(
            'elaborador', up.elaborador,
            'revisor', up.revisor,
            'aprovador', up.aprovador
          )
        )
      )
      FROM user_permissions up
      WHERE up.user_id = user_data.id
    )
  ) INTO result;
  
  RETURN result;
END;
$$;

-- Create a custom procedure to delete a user with logging
CREATE OR REPLACE FUNCTION delete_user_with_log(
  user_id_param UUID,
  reason_param TEXT,
  deleted_by_param UUID
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  user_data users_auth%ROWTYPE;
  deleter_role TEXT;
  result json;
BEGIN
  -- Check if deleter is master
  SELECT role
  FROM users_auth
  WHERE id = deleted_by_param
  INTO deleter_role;
  
  IF deleter_role != 'master' THEN
    SELECT json_build_object(
      'success', false,
      'message', 'Only master users can delete other users'
    ) INTO result;
    RETURN result;
  END IF;
  
  -- Get user data for log
  SELECT *
  FROM users_auth
  WHERE id = user_id_param
  INTO user_data;
  
  IF user_data.id IS NULL THEN
    SELECT json_build_object(
      'success', false,
      'message', 'User not found'
    ) INTO result;
    RETURN result;
  END IF;
  
  -- Create deletion log
  INSERT INTO deletion_log (
    user_id, table_name, record_id, record_data, reason, created_at
  ) VALUES (
    deleted_by_param,
    'users_auth',
    user_id_param::TEXT,
    row_to_json(user_data),
    reason_param,
    NOW()
  );
  
  -- Delete user permissions
  DELETE FROM user_permissions
  WHERE user_id = user_id_param;
  
  -- Delete user sessions
  DELETE FROM sessions
  WHERE user_id = user_id_param;
  
  -- Delete user
  DELETE FROM users_auth
  WHERE id = user_id_param;
  
  SELECT json_build_object(
    'success', true,
    'message', 'User deleted successfully'
  ) INTO result;
  
  RETURN result;
END;
$$;

-- Create a custom procedure to create non-conformities
CREATE OR REPLACE FUNCTION create_non_conformity(
  code TEXT,
  title TEXT,
  description TEXT,
  type TEXT,
  area TEXT,
  origin TEXT,
  origin_details TEXT,
  status TEXT,
  priority TEXT,
  registration_date TIMESTAMPTZ,
  occurrence_date TIMESTAMPTZ,
  progress INT,
  created_by UUID,
  responsible_for_analysis UUID[],
  followers UUID[],
  assigned_to UUID[]
)
RETURNS json
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
DECLARE
  new_id UUID;
  result json;
BEGIN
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
    created_at,
    updated_at
  ) VALUES (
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
    NOW(),
    NOW()
  )
  RETURNING id INTO new_id;
  
  SELECT json_build_object(
    'success', true,
    'id', new_id,
    'message', 'Non-conformity created successfully'
  ) INTO result;
  
  RETURN result;
END;
$$;
