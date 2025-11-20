# ISODOC – Product Requirement Document (PRD)

## Visão Geral
- **Produto**: Plataforma SaaS de Gestão da Qualidade multi-tenant para empresas (clientes) com módulos de Documentos, Indicadores, Não Conformidades (NC), Auditorias, Competências, SWOT, Manutenção e Administração.
- **Arquitetura**: Front-end React/Vite hospedado (ex.: Vercel) e backend serverless via Supabase (Postgres + Edge Functions). Multi-tenant por `client_id` com RLS.
- **Meta**: Garantir isolamento por cliente, segurança de dados, experiência guiada e extensível, e base técnica para reescrita completa quando necessário.

## Objetivos
- **Funcionais**: Gerir todo o ciclo de SGQ (documentos, NC, auditorias, indicadores, competências), com relatórios e painéis. Onboarding simples e seguro para novos clientes.
- **Técnicos**: Isolamento por `client_id` em todas as tabelas e consultas; autenticação confiável; políticas de RLS; Edge Functions para operações sensíveis; UI reativa com contagens e listas por tenant.

## Público-Alvo e Personas
- **Administrador do Cliente (Master)**: Configura a empresa, usuários e branding.
- **Usuário Operacional**: Registra NC, consulta documentos, interage com auditorias e indicadores.
- **Auditor/Consultor**: Agenda e executa auditorias, registra achados.
- **Admin SaaS**: Cria e reseta tenants, aplica políticas globais, monitora uso.

## Escopo
- **Incluso**: Autenticação por tenant; dashboard por `client_id`; CRUD de módulos; resets por tenant; envio de credenciais; logs de tentativas; configurações e branding.
- **Excluído (no escopo futuro)**: BI avançado; integrações externas de terceiros não presentes; automações complexas de workflow; SSO corporativo.

## Requisitos Funcionais (por Módulo)
### Autenticação e Sessão
- Login via Edge Function `auth-verify-login` com `{ email, password, tenant }`.
- Normalização de senha (`trim`), e-mail case-insensitive, associação automática de `client_id` se hash confere.
- Proteção de tentativas: janela de 10 min, bloqueio após 5 tentativas; função para limpeza administrativa.
- Fallback de diagnóstico `admin-debug-auth` (apenas para suporte) para comparar hash SHA-256.

### Administração
- Lista de clientes (`admin-clients-list`) com status/planos.
- Reset de tenant (`admin-tenant-reset`) preservando usuário master e removendo dados do cliente.
- Aplicação de RLS/DDL automatizada (`admin-apply-rls-auto`) em tabelas com `client_id`.
- Reenvio de credenciais e ajuste de senha do master (`admin-resend-credentials`, `admin-set-master-password`).

### Painel de Controle
- Cartões superiores carregam contagens por `client_id`:
  - NC abertas (`non_conformities` com `status='Aberta'`).
  - Documentos (`documents`).
  - Indicadores (`indicators`).
  - Auditorias (`audit_programs`).
  - Usuários ativos (`users_auth`).
- Documentos Recentes: últimos 5 documentos do tenant.
- Tendência de NC: série mensal por `client_id` (quando implementada).

### Usuários
- Listagem e permissões por `client_id`.
- Limites por plano carregados via hook (ex.: `useUserPlanLimits`).

### Documentos
- CRUD por `client_id` com histórico e estados (Ativo, Revisão etc.).
- Lista por pasta, ordenação e busca.

### Indicadores
- Cadastro de indicadores e medições (`indicator_measurements`) por `client_id`.
- Gráficos de desempenho e alertas.

### Não Conformidades (NC)
- Registro, edição e cancelamento por `client_id`.
- Origens e tipos por tenant; etapas: identificação, ação imediata, análise de causa, ação corretiva, efetividade.
- Relatórios e contagens (abertas/fechadas).

### Auditorias
- Programas e agendamentos por `client_id`.
- Templates multi-norma, checklists e resultados.

### Competências
- Colaboradores, perfis de competência, planos de treinamento por `client_id`.
- Certificações e requisitos legais específicos do tenant.

### SWOT
- Análises por departamento e escopo; matriz e fatores. (Sem dados mock; começa vazia para novos tenants).

### Manutenção
- Registros corretivos e histórico por `client_id`.

### Configurações da Empresa/Branding
- `company` por `client_id` (nome fantasia, `logo_url`).
- Exibição condicional de logo; fallback para nome quando não há logo.

## Modelagem de Dados (principais tabelas)
- **Multi-tenant**: Todas as tabelas operacionais devem possuir `client_id UUID NOT NULL`.
- **Exemplos**:
  - `users_auth(id, email, username, role, active, password_hash, client_id, created_at)`
  - `documents(id, title, type, status, folder_id, client_id, updated_at)`
  - `indicators(id, name, client_id)` e `indicator_measurements(id, indicator_id, value, date, notes, client_id)`
  - `non_conformities(id, status, type, origin_id, created_at, client_id, ...)`
  - `audit_programs(id, title, schedule, client_id, ...)`
  - `competence_profiles`, `employees`, `training_plans` todos com `client_id`.
  - `company(id, nome_fantasia, logo_url, client_id)`
  - `login_attempts(email, created_at, successful, ip, user_agent)`

## Segurança e Multi-tenant (RLS)
- **RLS**: Políticas `USING/WITH CHECK (client_id = current_client_id())`.
- **current_client_id()**: Obtido do JWT claims na requisição.
- **Índices**: Índice em `client_id` e colunas de junção (ex.: `indicator_id`).
- **Funções administrativas** (Service Role) executam DDL/Reset e ignoram RLS com segurança.

## Integrações
- **Supabase Postgres**: Armazenamento de dados e RLS.
- **Supabase Edge Functions**: Autenticação, resets, RLS auto, envio de credenciais.
- **Storage**: Logos e mídia da empresa (quando usado) referenciado por URL em `company.logo_url`.
- **E-mail**: Reenvio de credenciais via Edge Function; provedor configurado pelo projeto (ex.: SMTP/Resend) – encapsulado pela função.
- **Hospedagem Front-end**: Vercel (build com Vite) e domínio `app.isodoc.com.br` apontando para o projeto de produção.

## API – Edge Functions (contratos)
- `auth-verify-login` (POST)
  - Body: `{ email: string, password: string, tenant?: string }`
  - Resposta: `{ ok: boolean, user?: { id, email, username, role, client_id }, message?: string }`
  - Regras: `trim()` de senha, e-mail case-insensitive, fallback de busca sem tenant e associação de `client_id` quando necessário; registra tentativa de login.
- `admin-set-master-password` (POST)
  - Body: `{ client_id|client_slug, new_password }`
  - Ação: Atualiza `password_hash` (SHA-256) do master do tenant.
- `admin-resend-credentials` (POST)
  - Body: `{ client_id|client_slug }`
  - Ação: Envia e-mail com credenciais temporárias.
- `admin-debug-auth` (POST)
  - Body: `{ tenant, email, password }`
  - Resposta: `{ matches: [{ id, email, client_id, role, password_hash_equals }] }`
- `admin-clients-list` (POST)
  - Resposta: `{ clients: [{ id, url_personalizada, status, plano, created_at }] }`
- `admin-tenant-reset` (POST)
  - Body: `{ client_id|client_slug }`
  - Ação: Remove dados operacionais do tenant preservando usuário master e configurações mínimas.
- `admin-apply-rls-auto` (POST)
  - Ação: Aplica RLS a todas as tabelas com coluna `client_id`.
- `admin-clear-login-attempts` (POST)
  - Body: `{ email, minutes? }`
  - Ação: Remove tentativas recentes para desbloqueio.

## Fluxos Principais
- **Onboarding de Tenant**
  1) Criação do cliente (slug, plano, master). 2) Aplicação de RLS. 3) Envio de credenciais. 4) Painel inicia zerado.
- **Login e Sessão**
  1) Usuário informa e-mail/senha (com `tenant`). 2) Função verifica hash; associa `client_id` se necessário; protege tentativas. 3) UI salva sessão e carrega dados por `client_id`.
- **Reset de Tenant**
  1) Admin SaaS invoca função com `client_id|slug`. 2) Dados removidos com preservação do master. 3) Painel do tenant passa a exibir zeros.

## Requisitos Não Funcionais
- **Disponibilidade**: Edge Functions idempotentes e seguras; UI resiliente com fallback e mensagens claras.
- **Desempenho**: Consultas com `.eq('client_id', ...)` e índices adequados. Contagens com `head: true` e `count: 'exact'` nos cartões do painel.
- **Segurança**: RLS rigoroso; chaves de serviço somente em funções administrativas; nunca expor segredos no cliente.
- **Escalabilidade**: Multi-tenant pronto; tabelas com `client_id` e políticas consistentes.

## Observabilidade
- Logging em funções de autenticação e resets; painel administrativo para auditoria e métricas (escopo futuro).
- Registros de `login_attempts` para rate-limit e diagnóstico.

## Migração e Operações
- Assegurar `client_id` em todas as tabelas operacionais.
- Aplicar RLS com utilitário automático; criar índices e verificar políticas.
- Rotina de reset e de reenvio de credenciais.

## Testes e Aceitação
- **Unitários**: Edge Functions (validação de payloads e fluxos).
- **Integração**: Consultas por `client_id` em cada módulo.
- **E2E**: Onboarding de tenant novo → login → painéis zerados → CRUD básico.
- **Aceitação**: Painel zerado para novos tenants; login confiável; dados isolados entre clientes.

## Roadmap Técnico
- Implementar série mensal de NC por `client_id` no painel.
- Completar filtros `client_id` em todos os módulos restantes (SWOT, Competências, Manutenção) onde necessário.
- Painel Admin SaaS com métricas e operações em lote.

## Critérios de Sucesso
- Novos tenants iniciam sem dados (zerados).
- Nenhum dado vaza entre tenants.
- Login robusto sem mensagens genéricas injustificadas e com proteção contra tentativas.
- Contagens e listas do painel refletem os dados reais do tenant.

## Referências de Código (exemplos)
- Autenticação: `supabase/functions/auth-verify-login/index.ts`
- Reset de tenant: `supabase/functions/admin-tenant-reset/index.ts`
- Painel (contagens): `isodoc_vercel/src/components/dashboard/DashboardStats.tsx`
- Documentos recentes: `isodoc_vercel/src/components/dashboard/DocumentsList.tsx`
- Logo por tenant: `src/components/layout/ClientLogo.tsx`
- Não Conformidades (queries): `src/hooks/non-conformity/useNonConformityQueries.tsx`
- Indicadores (medições): `src/hooks/useIndicatorMeasurements.ts`

---

## Entrega
- Após aprovação, eu formato este PRD em documento final (PDF/Markdown), adiciono anexos com esquemas de dados e contratos das funções e, se quiser, crio um checklist de reescrita do projeto orientado por este PRD (módulo por módulo).
