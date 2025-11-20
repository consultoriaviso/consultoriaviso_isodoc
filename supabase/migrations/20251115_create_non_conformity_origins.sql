-- Create non_conformity_origins table and link with non_conformities
CREATE TABLE IF NOT EXISTS public.non_conformity_origins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  active boolean DEFAULT TRUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.non_conformities
  ADD COLUMN IF NOT EXISTS origin_id uuid REFERENCES public.non_conformity_origins(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_non_conformity_origins_active ON public.non_conformity_origins(active);
CREATE INDEX IF NOT EXISTS idx_non_conformities_origin_id ON public.non_conformities(origin_id);

INSERT INTO public.non_conformity_origins (name, description, active)
VALUES ('Auditoria Interna', 'Não conformidade identificada em auditoria interna', TRUE)
ON CONFLICT (name) DO NOTHING;
