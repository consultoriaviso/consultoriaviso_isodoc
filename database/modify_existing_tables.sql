-- Adicionar campos de controle de pagamento na tabela clients
ALTER TABLE clients 
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'pending_payment' 
  CHECK (subscription_status IN ('pending_payment', 'active', 'suspended', 'cancelled')),
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending' 
  CHECK (payment_status IN ('pending', 'paid', 'overdue', 'failed')),
ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS last_payment_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS next_billing_date DATE;

-- Adicionar campos na tabela users_auth para controle de acesso
ALTER TABLE users_auth 
ADD COLUMN IF NOT EXISTS account_status TEXT DEFAULT 'pending_activation' 
  CHECK (account_status IN ('pending_activation', 'active', 'suspended', 'blocked')),
ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES clients(id) ON DELETE SET NULL;