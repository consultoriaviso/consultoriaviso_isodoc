
-- Tabela principal de processos operacionais
CREATE TABLE IF NOT EXISTS operational_processes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  owner_id UUID REFERENCES users_auth(id) ON DELETE SET NULL,
  responsible TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft', 'active', 'archived', 'inactive')) DEFAULT 'draft',
  
  -- ISO 9001:2015 required fields
  objective TEXT,
  scope TEXT,
  inputs JSONB DEFAULT '[]',
  outputs JSONB DEFAULT '[]',
  activities TEXT,
  controls TEXT,
  metrics TEXT,
  resources TEXT,
  risks JSONB DEFAULT '[]',
  opportunities JSONB DEFAULT '[]',
  related_processes JSONB DEFAULT '[]',
  related_documents JSONB DEFAULT '[]',
  
  -- Metadata
  content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de execuções de processos
CREATE TABLE IF NOT EXISTS process_executions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  executed_by_id UUID REFERENCES users_auth(id) ON DELETE SET NULL,
  executed_by TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('planned', 'in-progress', 'completed', 'delayed', 'failed', 'cancelled')) DEFAULT 'planned',
  
  -- Datas
  planned_start_date TIMESTAMPTZ,
  planned_end_date TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Detalhes da execução
  notes TEXT,
  results TEXT,
  deviations TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de KPIs dos processos
CREATE TABLE IF NOT EXISTS process_kpis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  target DECIMAL NOT NULL,
  unit TEXT NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('diario', 'semanal', 'mensal', 'trimestral', 'semestral', 'anual')),
  current_value DECIMAL,
  status TEXT CHECK (status IN ('conforme', 'alerta', 'nao_conforme')),
  last_measured_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de melhorias dos processos (PDCA)
CREATE TABLE IF NOT EXISTS process_improvements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('plan', 'do', 'check', 'act')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'in-progress', 'completed', 'verified')) DEFAULT 'pending',
  responsible_id UUID REFERENCES users_auth(id) ON DELETE SET NULL,
  responsible TEXT NOT NULL,
  results TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de relações entre processos
CREATE TABLE IF NOT EXISTS process_relations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  target_process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('input', 'output', 'dependency', 'sequence')),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(source_process_id, target_process_id, relation_type)
);

-- Tabela de documentos vinculados aos processos
CREATE TABLE IF NOT EXISTS process_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  process_id UUID NOT NULL REFERENCES operational_processes(id) ON DELETE CASCADE,
  document_name TEXT NOT NULL,
  document_type TEXT NOT NULL,
  document_url TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_operational_processes_status ON operational_processes(status);
CREATE INDEX IF NOT EXISTS idx_operational_processes_category ON operational_processes(category);
CREATE INDEX IF NOT EXISTS idx_operational_processes_owner ON operational_processes(owner_id);
CREATE INDEX IF NOT EXISTS idx_process_executions_process_id ON process_executions(process_id);
CREATE INDEX IF NOT EXISTS idx_process_executions_status ON process_executions(status);
CREATE INDEX IF NOT EXISTS idx_process_executions_executed_by ON process_executions(executed_by_id);
CREATE INDEX IF NOT EXISTS idx_process_kpis_process_id ON process_kpis(process_id);
CREATE INDEX IF NOT EXISTS idx_process_improvements_process_id ON process_improvements(process_id);
CREATE INDEX IF NOT EXISTS idx_process_improvements_type ON process_improvements(type);
CREATE INDEX IF NOT EXISTS idx_process_relations_source ON process_relations(source_process_id);
CREATE INDEX IF NOT EXISTS idx_process_relations_target ON process_relations(target_process_id);

-- Row Level Security (RLS)
ALTER TABLE operational_processes ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_improvements ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_documents ENABLE ROW LEVEL SECURITY;

-- Políticas RLS básicas (permitir acesso para usuários autenticados)
CREATE POLICY "Users can view operational processes" ON operational_processes
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert operational processes" ON operational_processes
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update operational processes" ON operational_processes
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete operational processes" ON operational_processes
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process executions" ON process_executions
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process executions" ON process_executions
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process executions" ON process_executions
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process executions" ON process_executions
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process kpis" ON process_kpis
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process kpis" ON process_kpis
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process kpis" ON process_kpis
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process kpis" ON process_kpis
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process improvements" ON process_improvements
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process improvements" ON process_improvements
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process improvements" ON process_improvements
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process improvements" ON process_improvements
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process relations" ON process_relations
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process relations" ON process_relations
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process relations" ON process_relations
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process relations" ON process_relations
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can view process documents" ON process_documents
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert process documents" ON process_documents
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update process documents" ON process_documents
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete process documents" ON process_documents
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_operational_processes_updated_at BEFORE UPDATE ON operational_processes
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_executions_updated_at BEFORE UPDATE ON process_executions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_kpis_updated_at BEFORE UPDATE ON process_kpis
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_process_improvements_updated_at BEFORE UPDATE ON process_improvements
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
