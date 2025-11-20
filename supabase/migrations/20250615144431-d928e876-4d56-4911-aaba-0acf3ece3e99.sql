
-- Criar tabela indicators com suporte multi-normas
CREATE TABLE IF NOT EXISTS indicators (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  process text NOT NULL,
  target numeric NOT NULL,
  unit text NOT NULL DEFAULT 'percentage',
  frequency text NOT NULL DEFAULT 'monthly',
  data_source text NOT NULL DEFAULT 'manual',
  responsible_id text NOT NULL,
  start_date timestamp with time zone NOT NULL,
  end_date timestamp with time zone NOT NULL,
  current_value numeric,
  status text DEFAULT 'conforme',
  last_updated_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  
  -- Novos campos para multi-normas
  applicable_standards text[] DEFAULT ARRAY['ISO_9001'],
  indicator_category text,
  indicator_type text DEFAULT 'process',
  regulatory_requirement boolean DEFAULT false,
  environmental_aspect text,
  safety_hazard text,
  legal_requirement_ref text,
  measurement_method text,
  baseline_value numeric
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_indicators_applicable_standards ON indicators USING GIN (applicable_standards);
CREATE INDEX IF NOT EXISTS idx_indicators_category ON indicators (indicator_category);
CREATE INDEX IF NOT EXISTS idx_indicators_type ON indicators (indicator_type);
CREATE INDEX IF NOT EXISTS idx_indicators_status ON indicators (status);
CREATE INDEX IF NOT EXISTS idx_indicators_frequency ON indicators (frequency);

-- Habilitar RLS
ALTER TABLE indicators ENABLE ROW LEVEL SECURITY;

-- Política básica de acesso (ajuste conforme necessário)
CREATE POLICY "Permitir acesso completo aos indicadores" ON indicators
  FOR ALL USING (true);
