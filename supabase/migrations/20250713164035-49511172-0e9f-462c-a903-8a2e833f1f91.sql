-- CORREÇÃO DE FOREIGN KEYS - Módulo Processos Operacionais
-- Adicionar foreign keys que estão faltando

-- 1. Adicionar foreign key entre operational_processes.owner_id e users_auth.id
ALTER TABLE operational_processes 
ADD CONSTRAINT fk_operational_processes_owner 
FOREIGN KEY (owner_id) REFERENCES users_auth(id) ON DELETE SET NULL;

-- 2. Adicionar foreign key entre operational_processes.created_by e users_auth.id  
ALTER TABLE operational_processes 
ADD CONSTRAINT fk_operational_processes_created_by 
FOREIGN KEY (created_by) REFERENCES users_auth(id) ON DELETE SET NULL;

-- 3. Adicionar foreign key entre process_executions.executed_by e users_auth.id
ALTER TABLE process_executions 
ADD CONSTRAINT fk_process_executions_executed_by 
FOREIGN KEY (executed_by) REFERENCES users_auth(id) ON DELETE SET NULL;

-- 4. Criar índices adicionais para performance
CREATE INDEX IF NOT EXISTS idx_operational_processes_owner_id ON operational_processes(owner_id);
CREATE INDEX IF NOT EXISTS idx_operational_processes_created_by ON operational_processes(created_by);
CREATE INDEX IF NOT EXISTS idx_process_executions_executed_by ON process_executions(executed_by);

-- 5. Atualizar campos NULL que estão causando problemas nos JOINs
-- Definir um usuário padrão para processos órfãos (usar o primeiro usuário master/admin disponível)
UPDATE operational_processes 
SET owner_id = (
  SELECT id FROM users_auth 
  WHERE role IN ('master', 'admin') 
  ORDER BY created_at ASC 
  LIMIT 1
) 
WHERE owner_id IS NULL;

UPDATE operational_processes 
SET created_by = (
  SELECT id FROM users_auth 
  WHERE role IN ('master', 'admin') 
  ORDER BY created_at ASC 
  LIMIT 1
) 
WHERE created_by IS NULL;

UPDATE process_executions 
SET executed_by = (
  SELECT id FROM users_auth 
  WHERE role IN ('master', 'admin') 
  ORDER BY created_at ASC 
  LIMIT 1
) 
WHERE executed_by IS NULL;