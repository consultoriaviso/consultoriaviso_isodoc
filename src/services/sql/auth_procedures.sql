
-- Create stored procedures for authentication functionality

-- Check login attempts
CREATE OR REPLACE FUNCTION check_login_attempts(
  email_param TEXT,
  lockout_minutes INTEGER
) RETURNS JSON AS $$
DECLARE
  attempt_count INTEGER;
  last_attempt TIMESTAMP;
  is_locked BOOLEAN;
BEGIN
  SELECT COUNT(*), MAX(created_at)
  INTO attempt_count, last_attempt
  FROM login_attempts
  WHERE email = email_param
    AND created_at > NOW() - INTERVAL '1 hour'
    AND successful = FALSE;
  
  is_locked := attempt_count >= 5 AND last_attempt > NOW() - (lockout_minutes * INTERVAL '1 minute');
  
  RETURN json_build_object('count', attempt_count, 'locked', is_locked);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Log login attempt
CREATE OR REPLACE FUNCTION log_login_attempt(
  email_param TEXT,
  successful_param BOOLEAN,
  ip_address_param TEXT,
  user_agent_param TEXT
) RETURNS VOID AS $$
BEGIN
  INSERT INTO login_attempts (
    id,
    email,
    successful,
    ip_address,
    user_agent,
    created_at
  ) VALUES (
    gen_random_uuid(),
    email_param,
    successful_param,
    ip_address_param,
    user_agent_param,
    NOW()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create session
CREATE OR REPLACE FUNCTION create_session(
  user_id_param UUID,
  token_param TEXT,
  expires_at_param TIMESTAMP WITH TIME ZONE,
  ip_address_param TEXT,
  user_agent_param TEXT
) RETURNS JSON AS $$
DECLARE
  new_session_id UUID;
BEGIN
  INSERT INTO sessions (
    id,
    user_id,
    token,
    expires_at,
    ip_address,
    user_agent,
    created_at
  ) VALUES (
    gen_random_uuid(),
    user_id_param,
    token_param,
    expires_at_param,
    ip_address_param,
    user_agent_param,
    NOW()
  ) RETURNING id INTO new_session_id;
  
  RETURN json_build_object('success', TRUE, 'session_id', new_session_id);
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', FALSE, 'message', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Verify user credentials
CREATE OR REPLACE FUNCTION verify_user_credentials(
  email_param TEXT,
  password_hash_param TEXT
) RETURNS JSON AS $$
DECLARE
  user_record RECORD;
  verif_success BOOLEAN := FALSE;
BEGIN
  SELECT id, username, email, role, password_hash
  INTO user_record
  FROM users_auth
  WHERE email = email_param AND active = TRUE;
  
  IF user_record.id IS NOT NULL THEN
    -- In a real implementation, this would use bcrypt.verify
    -- Since we can't do that in SQL, we're just checking if hashes match
    -- In reality, your API should handle the password verification
    verif_success := password_hash_param = user_record.password_hash;
  END IF;
  
  IF verif_success THEN
    RETURN json_build_object(
      'success', TRUE,
      'user_id', user_record.id,
      'username', user_record.username,
      'email', user_record.email,
      'role', user_record.role
    );
  ELSE
    RETURN json_build_object(
      'success', FALSE,
      'message', 'Invalid credentials'
    );
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Verify session token
CREATE OR REPLACE FUNCTION verify_session_token(
  token_param TEXT
) RETURNS JSON AS $$
DECLARE
  session_record RECORD;
  user_record RECORD;
  user_permissions JSON;
BEGIN
  SELECT s.id, s.user_id, s.expires_at
  INTO session_record
  FROM sessions s
  WHERE s.token = token_param
    AND s.expires_at > NOW();
  
  IF session_record.id IS NULL THEN
    RETURN json_build_object(
      'success', FALSE,
      'message', 'Session not found or expired'
    );
  END IF;
  
  SELECT u.id, u.username, u.email, u.role
  INTO user_record
  FROM users_auth u
  WHERE u.id = session_record.user_id
    AND u.active = TRUE;
  
  IF user_record.id IS NULL THEN
    RETURN json_build_object(
      'success', FALSE,
      'message', 'User not found or inactive'
    );
  END IF;
  
  -- Get user permissions
  SELECT json_object_agg(
    p.module_key,
    json_build_object(
      'access', p.access,
      'roles', json_build_object(
        'elaborador', p.elaborador,
        'revisor', p.revisor,
        'aprovador', p.aprovador
      )
    )
  ) INTO user_permissions
  FROM user_permissions p
  WHERE p.user_id = user_record.id;
  
  RETURN json_build_object(
    'success', TRUE,
    'session_id', session_record.id,
    'user_id', user_record.id,
    'username', user_record.username,
    'email', user_record.email,
    'role', user_record.role,
    'permissions', COALESCE(user_permissions, '{}'::json),
    'expires_at', session_record.expires_at
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get user permissions
CREATE OR REPLACE FUNCTION get_user_permissions(
  user_id_param UUID
) RETURNS SETOF user_permissions AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM user_permissions
  WHERE user_id = user_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get users
CREATE OR REPLACE FUNCTION get_users()
RETURNS SETOF users_auth AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM users_auth
  ORDER BY username;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get deletion logs
CREATE OR REPLACE FUNCTION get_deletion_logs()
RETURNS TABLE (
  id UUID,
  user_id UUID,
  table_name TEXT,
  record_id TEXT,
  record_data JSONB,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  users_auth JSONB
) AS $$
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
    json_build_object(
      'username', u.username,
      'email', u.email
    ) AS users_auth
  FROM deletion_log dl
  LEFT JOIN users_auth u ON dl.user_id = u.id
  ORDER BY dl.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update user permission
CREATE OR REPLACE FUNCTION update_user_permission(
  user_id_param UUID,
  module_key_param TEXT,
  access_param TEXT,
  elaborador_param BOOLEAN,
  revisor_param BOOLEAN,
  aprovador_param BOOLEAN
) RETURNS JSON AS $$
DECLARE
  existing_id UUID;
BEGIN
  -- Check if permission already exists
  SELECT id INTO existing_id
  FROM user_permissions
  WHERE user_id = user_id_param AND module_key = module_key_param;
  
  IF existing_id IS NOT NULL THEN
    -- Update existing
    UPDATE user_permissions
    SET 
      access = access_param,
      elaborador = elaborador_param,
      revisor = revisor_param,
      aprovador = aprovador_param,
      updated_at = NOW()
    WHERE id = existing_id;
  ELSE
    -- Insert new
    INSERT INTO user_permissions (
      id,
      user_id,
      module_key,
      access,
      elaborador,
      revisor,
      aprovador,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      user_id_param,
      module_key_param,
      access_param,
      elaborador_param,
      revisor_param,
      aprovador_param,
      NOW(),
      NOW()
    );
  END IF;
  
  RETURN json_build_object('success', TRUE);
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', FALSE, 'message', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Delete user with log
CREATE OR REPLACE FUNCTION delete_user_with_log(
  user_id_param UUID,
  reason_param TEXT,
  deleted_by_param UUID
) RETURNS JSON AS $$
DECLARE
  user_data JSONB;
BEGIN
  -- Get user data before deletion
  SELECT row_to_json(u)::jsonb INTO user_data
  FROM users_auth u
  WHERE id = user_id_param;
  
  IF user_data IS NULL THEN
    RETURN json_build_object('success', FALSE, 'message', 'User not found');
  END IF;
  
  -- Log the deletion
  INSERT INTO deletion_log (
    id,
    user_id,
    table_name,
    record_id,
    record_data,
    reason,
    created_at
  ) VALUES (
    gen_random_uuid(),
    deleted_by_param,
    'users_auth',
    user_id_param::text,
    user_data,
    reason_param,
    NOW()
  );
  
  -- Delete the user
  DELETE FROM users_auth
  WHERE id = user_id_param;
  
  RETURN json_build_object('success', TRUE);
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', FALSE, 'message', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create master user
CREATE OR REPLACE FUNCTION create_master_user(
  id_param UUID,
  username_param TEXT,
  email_param TEXT,
  password_hash_param TEXT
) RETURNS JSON AS $$
DECLARE
  user_id UUID;
BEGIN
  -- Insert the master user
  INSERT INTO users_auth (
    id,
    username,
    email,
    password_hash,
    role,
    active,
    created_at,
    updated_at
  ) VALUES (
    id_param,
    username_param,
    email_param,
    password_hash_param,
    'master',
    TRUE,
    NOW(),
    NOW()
  ) RETURNING id INTO user_id;
  
  RETURN json_build_object('success', TRUE, 'id', user_id);
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', FALSE, 'message', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create user
CREATE OR REPLACE FUNCTION create_user(
  username_param TEXT,
  email_param TEXT,
  password_hash_param TEXT,
  role_param TEXT
) RETURNS JSON AS $$
DECLARE
  user_id UUID;
BEGIN
  -- Insert the new user
  INSERT INTO users_auth (
    id,
    username,
    email,
    password_hash,
    role,
    active,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    username_param,
    email_param,
    password_hash_param,
    role_param,
    TRUE,
    NOW(),
    NOW()
  ) RETURNING id INTO user_id;
  
  RETURN json_build_object('success', TRUE, 'id', user_id);
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', FALSE, 'message', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
