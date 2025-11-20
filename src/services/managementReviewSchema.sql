
-- Tabela principal de análises críticas pela direção
CREATE TABLE IF NOT EXISTS management_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Planned', 'InProgress', 'Completed', 'Cancelled')) DEFAULT 'Planned',
  
  -- Status das ações anteriores
  previous_actions_status TEXT,
  previous_actions_attachments JSONB DEFAULT '[]',
  previous_actions_ai_summary TEXT,
  
  -- Contexto da organização
  internal_issues TEXT,
  external_issues TEXT,
  context_attachments JSONB DEFAULT '[]',
  context_ai_summary TEXT,
  
  -- Feedback do cliente
  customer_score DECIMAL,
  customer_comments TEXT,
  customer_ai_sentiment TEXT,
  
  -- Conformidade do produto
  product_conformity_score DECIMAL,
  product_conformity_comments TEXT,
  
  -- Resultados de monitoramento
  monitoring_data DECIMAL,
  monitoring_chart_url TEXT,
  
  -- Resultados de auditoria
  audit_results JSONB DEFAULT '[]',
  
  -- Adequação de recursos
  resource_adequacy_text TEXT,
  resource_adequacy_rating TEXT CHECK (resource_adequacy_rating IN ('Adequate', 'Insufficient')),
  calibration_status TEXT,
  
  -- Revisão da política e objetivos
  quality_policy_review TEXT,
  quality_objectives_review TEXT,
  
  -- Decisões
  decisions TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de participantes das análises críticas
CREATE TABLE IF NOT EXISTS review_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users_auth(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de desempenho dos processos
CREATE TABLE IF NOT EXISTS review_process_performance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  process_name TEXT NOT NULL,
  kpi DECIMAL NOT NULL,
  target DECIMAL NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de desempenho de fornecedores
CREATE TABLE IF NOT EXISTS review_supplier_performance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  supplier_id TEXT NOT NULL,
  supplier_name TEXT,
  score DECIMAL NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de efetividade das ações de risco
CREATE TABLE IF NOT EXISTS review_risk_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  risk_id TEXT NOT NULL,
  risk_description TEXT,
  effectiveness TEXT CHECK (effectiveness IN ('Effective', 'Ineffective')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de oportunidades de melhoria
CREATE TABLE IF NOT EXISTS review_improvement_opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')) DEFAULT 'Medium',
  ai_suggested BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de ações resultantes
CREATE TABLE IF NOT EXISTS review_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  responsible_id UUID REFERENCES users_auth(id) ON DELETE SET NULL,
  responsible_name TEXT NOT NULL,
  responsible_email TEXT,
  deadline TIMESTAMPTZ NOT NULL,
  resources TEXT,
  effectiveness_indicator TEXT,
  priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')) DEFAULT 'Medium',
  status TEXT CHECK (status IN ('NotStarted', 'InProgress', 'Completed', 'Overdue')) DEFAULT 'NotStarted',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de evidências das ações
CREATE TABLE IF NOT EXISTS review_action_evidence (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action_id UUID NOT NULL REFERENCES review_actions(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  file_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de assinaturas
CREATE TABLE IF NOT EXISTS review_signatures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES management_reviews(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users_auth(id) ON DELETE SET NULL,
  signature_data TEXT NOT NULL,
  signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_management_reviews_date ON management_reviews(date);
CREATE INDEX IF NOT EXISTS idx_management_reviews_status ON management_reviews(status);
CREATE INDEX IF NOT EXISTS idx_review_participants_review_id ON review_participants(review_id);
CREATE INDEX IF NOT EXISTS idx_review_process_performance_review_id ON review_process_performance(review_id);
CREATE INDEX IF NOT EXISTS idx_review_actions_review_id ON review_actions(review_id);
CREATE INDEX IF NOT EXISTS idx_review_actions_status ON review_actions(status);
CREATE INDEX IF NOT EXISTS idx_review_actions_deadline ON review_actions(deadline);

-- Row Level Security (RLS)
ALTER TABLE management_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_process_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_supplier_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_risk_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_improvement_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_action_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_signatures ENABLE ROW LEVEL SECURITY;

-- Políticas RLS básicas (permitir acesso para usuários autenticados)
CREATE POLICY "Users can view management reviews" ON management_reviews
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert management reviews" ON management_reviews
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update management reviews" ON management_reviews
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete management reviews" ON management_reviews
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Aplicar políticas similares para todas as tabelas relacionadas
CREATE POLICY "Users can manage review participants" ON review_participants
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage process performance" ON review_process_performance
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage supplier performance" ON review_supplier_performance
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage risk actions" ON review_risk_actions
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage improvement opportunities" ON review_improvement_opportunities
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage review actions" ON review_actions
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage action evidence" ON review_action_evidence
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage signatures" ON review_signatures
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Triggers para updated_at
CREATE TRIGGER update_management_reviews_updated_at BEFORE UPDATE ON management_reviews
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_review_actions_updated_at BEFORE UPDATE ON review_actions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
