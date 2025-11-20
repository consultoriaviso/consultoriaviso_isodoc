## Visão Geral

* Auditar e reforçar o isolamento por cliente (multi‑tenant) em todas as tabelas e arquivos de armazenamento

* Implementar rotina de backup/exportação por cliente, com agendamento, histórico e restauração validada

* Atender ISO 9001: política de backup, evidência de test restore, rastreabilidade e registros

## Isolamento por Cliente (Banco)

1. Inventário de tabelas e colunas tenant:

   * Mapear: `clients`, `client_contacts`, `users_auth`, `payment_transactions`, e módulos (documentos, não conformidades, riscos, fornecedores etc.)

   * Verificar presença de `client_id` e FKs; adicionar quando ausente
2. RLS (Row‑Level Security) base:

   * Habilitar RLS em todas as tabelas que armazenam dados da empresa

   * Criar função `current_client_id()` que resolve o `client_id` do usuário atual (via `users_auth`)

   * Políticas por tabela:

     * SELECT/UPDATE/DELETE: `client_id = current_client_id()`

     * INSERT: `client_id = current_client_id()` (ou service role via Function)

   * Funções de serviço (Stripe/Resend/Admin): executam com Service Role e não sofrem RLS
3. Armazenamento (Supabase Storage):

   * Buckets com prefixo por tenant: `clients/{client_id}/...`

   * Policies de Storage: permitir acesso apenas quando `current_client_id()` corresponde ao prefixo

## Backup por Cliente

1. Função Edge: `client-backup-create`

   * Entrada: `client_id`

   * Coleta dados de todas as tabelas com `client_id`, gera arquivos `JSON`/`CSV` (um por tabela)

   * Inclui manifesto de armazenamento: lista de objetos em `clients/{client_id}/` com caminho e checksum

   * Compacta em `.zip` e grava em bucket `backups/{client_id}/{YYYYMMDD-HHMM}.zip`

   * Registra em `client_backups` (id, client\_id, created\_at, size, tables, storage\_manifest)
2. UI/Admin e Cliente:

   * Botão “Fazer backup agora” (Admin SaaS e Configurações do Cliente)

   * Lista de backups com download

## Restauração por Cliente

1. Função Edge: `client-backup-restore`

   * Entrada: `client_id`, `backup_id` (ou caminho)

   * Validação: ambiente alvo vazio ou confirmação explícita

   * Aplica upsert em cada tabela; restaura objetos do Storage a partir do manifesto

   * Log em tabela `client_backup_restores` (data, responsável, resultado)
2. Teste periódico (ISO 9001):

   * Rotina mensal de test restore em ambiente de homologação

   * Relatório automático anexado ao registro

## Agendamento e Retenção

1. Schedules (Functions → Schedules):

   * Backup semanal por cliente ativo

   * Retenção (ex.: 90 dias), limpeza de backups antigos
2. Alertas/Notificações:

   * Enviar e‑mail ao responsável da empresa após cada backup

## Verificações e Evidências

1. Verificar RLS efetivo: consultas do usuário devem retornar apenas dados do próprio `client_id`
2. Auditoria: triggers de log com `user_id`/`client_id` nos eventos críticos
3. Documentação ISO 9001:

   * Política de Backup e Recuperação

   * Matriz de tabelas e políticas RLS

   * Procedimento de Test Restore e registros

## Entregáveis Técnicos

* SQL para criar/ajustar colunas `client_id`, FKs e habilitar RLS com políticas

* Funções Edge `client-backup-create` e `client-backup-restore` + bucket `backups`

* Tabelas `client_backups` e `client_backup_restores`

* UI: botões e lista de backups (Admin SaaS e cliente)

* Schedules e notificações Resend

## Próximos Passos

1. Executar auditoria das tabelas e confirmar onde falta `client_id`
2. Aplicar RLS/policies e storage policies por prefixo
3. Implementar e publicar funções de backup/restore
4. Adicionar UI e agendamentos
5. Validar com um cliente de teste: realizar backup, apagar dados, restaurar e comprovar integridade

