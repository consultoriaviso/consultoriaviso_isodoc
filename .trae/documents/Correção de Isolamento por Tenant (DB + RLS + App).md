## O que é "slug"

* O "slug" é o identificador do cliente na URL personalizada, a parte final do link:

  * Ex.: `app.isodoc.com.br/bio-condominio` → slug: `bio-condominio`

  * Ex.: `app.isodoc.com.br/adviso` → slug: `adviso`

* Usamos o slug para resolver o `client_id` no backend e filtrar todas as consultas por tenant.

## Diagnóstico do Banco e Segurança

* Várias tabelas críticas não possuem `client_id` e/ou políticas RLS filtrando por tenant:

  * `users_auth`, `documents`, `indicators`/`indicator_measurements`, tabelas de auditoria e módulos operacionais.

* Políticas RLS encontradas são permissivas (muitas com `USING (true)`), sem restrição por `client_id`.

* Há colunas multiempresa (`organization_id`/`company_id`) em `documents` e `indicators`, mas não `client_id` — isso viabiliza multiempresa, não multi-tenant SaaS por cliente.

* Consequência: queries sem filtro e RLS abertas permitem leitura cruzada de dados.

## Plano de Correção (End-to-End)

### 1) Resolução de Tenant e Sessão

* Garantir resolver `{slug → client_id}` no login e armazenar `client_id` em sessão.

* Expor helper no app para todas as consultas: `.eq('client_id', session.client_id)` (fail-safe não executa sem `client_id`).

### 2) Migrações de Banco (Adicionar client\_id)

* Adicionar `client_id UUID REFERENCES clients(id)` em tabelas críticas:

  * `users_auth`, `documents`, `indicators`, `indicator_measurements`, `audits` e tabelas filhas (checklists, resultados, não conformidades, oportunidades, etc.), e módulos operacionais (risks, processes, trainings, suppliers, equipment, calibrations, incidents, kpis domínios específicos).

* Backfill: popular `client_id` dos registros existentes conforme origem (por exemplo, associando pelo usuário/master ou mapeamentos existentes).

* Índices: criar `idx_<tabela>_client_id` para performance.

### 3) Políticas RLS (Restrição por client\_id)

* Habilitar RLS em todas as tabelas críticas.

* Políticas por operação:

  * SELECT: `USING (client_id = auth.jwt() → 'client_id')`

  * INSERT/UPDATE/DELETE: `WITH CHECK (client_id = auth.jwt() → 'client_id')`

* Funções Edge administrativas (Service Role) continuam, mas sempre validam `{slug → client_id}` e rejeitam payload divergente.

### 4) App: Filtros e Remoção de Mocks

* Atualizar todas as consultas Supabase para incluir `client_id` (Users, Painel, Auditorias, Documentos, etc.).

* Trocar limites de usuários para ler `clients.usuarios_liberados` do tenant; remover valores hardcoded.

* Branding: usar `clients.brand_logo_url` (nulo por padrão); ocultar logo quando nulo e habilitar upload por tenant.

### 5) Reset/Saneamento de Tenants Novos

* Função administrativa `admin-tenant-reset` para zerar dados de um tenant preservando apenas o master e limpando branding.

* Executar para `bio-condominio` e `adviso` após migração e atualização do app.

### 6) Validação

* Testes E2E:

  * Login em `bio-condominio` e `adviso` → Painel zerado, Usuários apenas master, demais módulos vazios.

  * Criar registros em um tenant e verificar que não aparecem no outro.

## Entregáveis

* Migrações aplicadas com `client_id` e índices.

* RLS reforçada por tenant em todas as tabelas críticas.

* App atualizado com filtros por tenant e sem mocks.

* Reset executado em `bio-condominio` e `adviso`.

* Checklist de verificação em Painel, Usuários, Auditorias, Documentos e Branding.

## Confirmação

* Posso iniciar as migrações e ajustes, aplicar RLS, atualizar o app e executar o reset nos dois tenants (`bio-condominio` e `adviso`). Deseja que eu proceda agora?

