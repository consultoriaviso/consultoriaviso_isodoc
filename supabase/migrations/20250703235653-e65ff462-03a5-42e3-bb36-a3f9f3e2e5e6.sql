-- Criar usuário master temporário para teste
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
  'admin',
  'admin@test.com',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password
  'master',
  true,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;