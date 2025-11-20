
-- Adiciona a coluna 'higher_is_better' na tabela de indicadores
-- Esta coluna ajudará a determinar se um valor maior é bom ou ruim para a meta
ALTER TABLE public.indicators
ADD COLUMN IF NOT EXISTS higher_is_better BOOLEAN DEFAULT TRUE;

-- Cria a tabela para armazenar as medições dos indicadores
CREATE TABLE IF NOT EXISTS public.indicator_measurements (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  indicator_id uuid NOT NULL REFERENCES public.indicators(id) ON DELETE CASCADE,
  value numeric NOT NULL,
  date timestamp with time zone NOT NULL,
  notes text,
  created_by text, -- Pode ser o ID ou nome do usuário
  created_at timestamp with time zone DEFAULT now()
);

-- Cria índices para otimizar as consultas
CREATE INDEX IF NOT EXISTS idx_indicator_measurements_indicator_id ON public.indicator_measurements (indicator_id);
CREATE INDEX IF NOT EXISTS idx_indicator_measurements_date ON public.indicator_measurements (date);

-- Habilita a Segurança em Nível de Linha (RLS)
ALTER TABLE public.indicator_measurements ENABLE ROW LEVEL SECURITY;

-- Política de RLS: por enquanto, permite acesso total. 
-- Futuramente, podemos restringir isso por usuário.
CREATE POLICY "Permitir acesso completo às medições de indicadores" ON public.indicator_measurements
  FOR ALL
  USING (true)
  WITH CHECK (true);

