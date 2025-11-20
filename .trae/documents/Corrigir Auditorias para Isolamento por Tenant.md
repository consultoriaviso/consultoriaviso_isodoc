## Diagnóstico

* Conferir todas as entradas do módulo Auditorias que ainda renderizam dados estáticos ou sem escopo de cliente

* Verificar componentes/páginas: `MultiStandardAuditDashboard`, widgets e listas que possam estar lendo arrays locais ou hooks sem `client_id`

* Confirmar que a sessão carrega `client_id` e que as queries usam `.eq('client_id', ...)`

## Ajustes de Código

* Remover qualquer fonte de dados mock em componentes de Auditorias (cards, gráficos e listas)

* Garantir que todos os componentes consumam o hook `useMultiStandardAudit` já filtrado por `client_id`

* Padronizar invocação de functions (se houver agregações) via util comum que injeta `Authorization` e `apikey`

* Incluir `client_id` em todas as queries Supabase e nas invocações de functions relacionadas

* Ajustar estados vazios: exibir "Sem dados" para tenants novos

## Query Keys e Cache

* Incluir `client_id` nas `queryKey` do React Query para evitar cross‑tenant cache

* Invalidar caches após login/tenant switch

## Verificação e Publicação

* Testar no tenant “adviso” e em um cliente novo (sem dados) para confirmar lista e dashboards vazios

* Publicar deploy individual do módulo Auditorias

* Validar telas: Dashboard, Programas, Relatórios; confirmar que nenhuma leitura usa dados estáticos

## Entregáveis

* Código sem mocks em Auditorias

* Todas as consultas filtradas por `client_id`

* Estados vazios coerentes para clientes novos

* Deploy do módulo com validação em dois tenants

## Próximo Passo

* Após confirmação, repetir a mesma auditoria de isolamento nos módulos restantes (Processos, Requisitos de Cliente, Mudanças, Fornecedores, Competência, Satisfação)

