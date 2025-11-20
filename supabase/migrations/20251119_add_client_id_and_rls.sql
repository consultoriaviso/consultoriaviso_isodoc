-- Add client_id columns and RLS policies for multi-tenant isolation
-- This migration is idempotent (uses IF NOT EXISTS) where possible

-- Helper: extract client_id from JWT claims
-- Usage in policies: (current_setting('request.jwt.claims', true)::jsonb->>'client_id')

-- users_auth
ALTER TABLE IF EXISTS public.users_auth ADD COLUMN IF NOT EXISTS client_id uuid;
CREATE INDEX IF NOT EXISTS idx_users_auth_client_id ON public.users_auth(client_id);
ALTER TABLE IF EXISTS public.users_auth ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS users_auth_tenant_select ON public.users_auth;
CREATE POLICY users_auth_tenant_select ON public.users_auth FOR SELECT USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
DROP POLICY IF EXISTS users_auth_tenant_write ON public.users_auth;
CREATE POLICY users_auth_tenant_write ON public.users_auth FOR INSERT WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY users_auth_tenant_update ON public.users_auth FOR UPDATE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
) WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY users_auth_tenant_delete ON public.users_auth FOR DELETE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);

-- departments
ALTER TABLE IF EXISTS public.departments ADD COLUMN IF NOT EXISTS client_id uuid;
CREATE INDEX IF NOT EXISTS idx_departments_client_id ON public.departments(client_id);
ALTER TABLE IF EXISTS public.departments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS departments_tenant_select ON public.departments;
CREATE POLICY departments_tenant_select ON public.departments FOR SELECT USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
DROP POLICY IF EXISTS departments_tenant_write ON public.departments;
CREATE POLICY departments_tenant_write ON public.departments FOR INSERT WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY departments_tenant_update ON public.departments FOR UPDATE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
) WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY departments_tenant_delete ON public.departments FOR DELETE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);

-- document_references
ALTER TABLE IF EXISTS public.document_references ADD COLUMN IF NOT EXISTS client_id uuid;
CREATE INDEX IF NOT EXISTS idx_document_references_client_id ON public.document_references(client_id);
ALTER TABLE IF EXISTS public.document_references ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS doc_refs_tenant_select ON public.document_references;
CREATE POLICY doc_refs_tenant_select ON public.document_references FOR SELECT USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
DROP POLICY IF EXISTS doc_refs_tenant_write ON public.document_references;
CREATE POLICY doc_refs_tenant_write ON public.document_references FOR INSERT WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY doc_refs_tenant_update ON public.document_references FOR UPDATE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
) WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY doc_refs_tenant_delete ON public.document_references FOR DELETE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);

-- documents
ALTER TABLE IF EXISTS public.documents ADD COLUMN IF NOT EXISTS client_id uuid;
CREATE INDEX IF NOT EXISTS idx_documents_client_id ON public.documents(client_id);
ALTER TABLE IF EXISTS public.documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS documents_tenant_select ON public.documents;
CREATE POLICY documents_tenant_select ON public.documents FOR SELECT USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
DROP POLICY IF EXISTS documents_tenant_write ON public.documents;
CREATE POLICY documents_tenant_write ON public.documents FOR INSERT WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY documents_tenant_update ON public.documents FOR UPDATE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
) WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY documents_tenant_delete ON public.documents FOR DELETE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);

-- indicators
ALTER TABLE IF EXISTS public.indicators ADD COLUMN IF NOT EXISTS client_id uuid;
CREATE INDEX IF NOT EXISTS idx_indicators_client_id ON public.indicators(client_id);
ALTER TABLE IF EXISTS public.indicators ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS indicators_tenant_select ON public.indicators;
CREATE POLICY indicators_tenant_select ON public.indicators FOR SELECT USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
DROP POLICY IF EXISTS indicators_tenant_write ON public.indicators;
CREATE POLICY indicators_tenant_write ON public.indicators FOR INSERT WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY indicators_tenant_update ON public.indicators FOR UPDATE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
) WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY indicators_tenant_delete ON public.indicators FOR DELETE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);

-- indicator_measurements
ALTER TABLE IF EXISTS public.indicator_measurements ADD COLUMN IF NOT EXISTS client_id uuid;
CREATE INDEX IF NOT EXISTS idx_indicator_measurements_client_id ON public.indicator_measurements(client_id);
ALTER TABLE IF EXISTS public.indicator_measurements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ind_meas_tenant_select ON public.indicator_measurements;
CREATE POLICY ind_meas_tenant_select ON public.indicator_measurements FOR SELECT USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
DROP POLICY IF EXISTS ind_meas_tenant_write ON public.indicator_measurements;
CREATE POLICY ind_meas_tenant_write ON public.indicator_measurements FOR INSERT WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY ind_meas_tenant_update ON public.indicator_measurements FOR UPDATE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
) WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY ind_meas_tenant_delete ON public.indicator_measurements FOR DELETE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);

-- audits (principal)
ALTER TABLE IF EXISTS public.audits ADD COLUMN IF NOT EXISTS client_id uuid;
CREATE INDEX IF NOT EXISTS idx_audits_client_id ON public.audits(client_id);
ALTER TABLE IF EXISTS public.audits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS audits_tenant_select ON public.audits;
CREATE POLICY audits_tenant_select ON public.audits FOR SELECT USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
DROP POLICY IF EXISTS audits_tenant_write ON public.audits;
CREATE POLICY audits_tenant_write ON public.audits FOR INSERT WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY audits_tenant_update ON public.audits FOR UPDATE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
) WITH CHECK (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
CREATE POLICY audits_tenant_delete ON public.audits FOR DELETE USING (
  client_id IS NOT NULL AND client_id = (current_setting('request.jwt.claims', true)::jsonb->>'client_id')::uuid
);
