
-- Adiciona suporte multi-norma e campos especializados à tabela de não conformidades

ALTER TABLE non_conformities
ADD COLUMN IF NOT EXISTS applicable_standards text[] DEFAULT ARRAY['ISO_9001'::text],
ADD COLUMN IF NOT EXISTS type_by_standard jsonb DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS severity_by_standard jsonb DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS environmental_fields jsonb DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS sso_fields jsonb DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS legal_deadline date,
ADD COLUMN IF NOT EXISTS origin_by_standard jsonb DEFAULT '{}'::jsonb;

-- Exemplos de campos a serem armazenados no json ambiental_fields:
-- aspecto_relacionado, impacto_real, impacto_potencial, requisito_legal_afetado, licenca_impactada, compartimento_afetado, area_contaminada, orgao_comunicado, multa_aplicada, custo_remediacao, prazo_adequacao_legal, medidas_contingencia, monitoramento_adicional

-- Exemplos de campos a serem armazenados no json sso_fields:
-- perigo_relacionado, tipo_exposicao, parte_corpo_afetada, gravidade_lesao, tempo_afastamento, nr_relacionada, funcao_trabalhador, experiencia_trabalhador, turno_ocorrencia, testemunhas, atendimento_medico, cat_emitida, investigacao_obrigatoria, trabalho_suspenso, area_interditada

-- Para evolução: 
-- adicionar futuras constraints, triggers de atualização ou views conforme fluxos evoluam

