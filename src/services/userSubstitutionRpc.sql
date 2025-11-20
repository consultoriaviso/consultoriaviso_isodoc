
-- Function to append to a status history JSON array
CREATE OR REPLACE FUNCTION public.append_status_history(
  current_history JSONB,
  new_status TEXT,
  changed_by UUID
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF current_history IS NULL OR current_history = 'null'::jsonb OR current_history = '[]'::jsonb THEN
    current_history := '[]'::jsonb;
  END IF;

  RETURN current_history || jsonb_build_object(
    'status', new_status,
    'changedAt', NOW(),
    'changedBy', changed_by
  );
END;
$$;

-- Improved substitute_user function that handles the email constraint properly
CREATE OR REPLACE FUNCTION public.substitute_user_v2(
  email_param TEXT,
  new_username_param TEXT,
  new_full_name_param TEXT,
  new_password_hash_param TEXT,
  role_param TEXT,
  substituted_by_param UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  old_user_id UUID;
  new_user_id UUID;
  temp_email TEXT;
  substitution_id UUID;
BEGIN
  -- Get old user
  SELECT id INTO old_user_id
  FROM users_auth
  WHERE email = email_param AND active = TRUE;
  
  IF old_user_id IS NULL THEN
    RETURN json_build_object('success', FALSE, 'message', 'Usuário ativo com este e-mail não encontrado');
  END IF;
  
  -- Generate a temporary email to avoid unique constraint violation
  temp_email := email_param || '_temp_' || now()::text;
  
  -- Update old user email to temporary value and inactivate
  UPDATE users_auth
  SET 
    email = temp_email,
    active = FALSE,
    updated_at = NOW(),
    status_history = COALESCE(status_history, '[]'::jsonb) || 
      jsonb_build_object(
        'status', 'Inactive',
        'changedAt', NOW(),
        'changedBy', substituted_by_param
      )::jsonb
  WHERE id = old_user_id;
  
  -- Create new user with original email
  INSERT INTO users_auth (
    username,
    email,
    password_hash,
    role,
    active,
    full_name,
    created_at,
    updated_at,
    status_history
  ) VALUES (
    new_username_param,
    email_param,
    new_password_hash_param,
    role_param,
    TRUE,
    new_full_name_param,
    NOW(),
    NOW(),
    jsonb_build_array(
      jsonb_build_object(
        'status', 'Active',
        'changedAt', NOW(),
        'changedBy', substituted_by_param
      )
    )
  ) RETURNING id INTO new_user_id;
  
  -- Record substitution
  INSERT INTO email_substitutions (
    id,
    email,
    previous_user_id,
    new_user_id,
    substituted_at
  ) VALUES (
    gen_random_uuid(),
    email_param,
    old_user_id,
    new_user_id,
    NOW()
  ) RETURNING id INTO substitution_id;
  
  -- Copy permissions from old user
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
  )
  SELECT 
    gen_random_uuid(),
    new_user_id,
    module_key,
    access,
    elaborador,
    revisor,
    aprovador,
    NOW(),
    NOW()
  FROM 
    user_permissions
  WHERE 
    user_id = old_user_id;
  
  RETURN json_build_object(
    'success', TRUE, 
    'old_user_id', old_user_id, 
    'new_user_id', new_user_id,
    'substitution_id', substitution_id
  );
EXCEPTION WHEN OTHERS THEN
  -- If anything fails, return error
  RETURN json_build_object('success', FALSE, 'message', SQLERRM);
END;
$$;
