
-- Adicionar colunas evidences e traceability à tabela change_requests
ALTER TABLE change_requests 
ADD COLUMN IF NOT EXISTS evidences JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS traceability TEXT DEFAULT '';
