## Diagnóstico Inicial
- Sintoma: novos clientes acessam módulos com dados idênticos (usuários, KPIs, logomarca), quando deveriam estar zerados.
- Causa provável:
  - Consultas sem filtro por `client_id` (ou filtro quebrado) em módulos: Usuários & Permissões, Painel, Configurações/Logomarca, e demais.
  - Uso de mocks/hardcoded (ex.: limites de usuários, logo padrão) em vez de ler `clients` do tenant.
  - RLS permissiva e/ou funções sem validar `client_id` no payload.
  - Mapeamento de tenant (slug) → `client_id` inconsistente no front.

## Estratégia Técnica
1. Contexto do Tenant
- Criar/garantir `useTenant()` que retorna `{ clientId, tenantSlug }`:
  - Priorizar `tenantSlug` de `?tenant=` e resolver `clientId` via `clients.url_personalizada`.
  - Expor helper `queryForTenant(table)` que sempre aplica `.eq('client_id', clientId)`.

2. Varredura e Correção de Módulos (100% filtrados por `client_id`)
- Usuários & Permissões:
  - Listagem: `users_auth` filtrado por `client_id`.
  - Contagem/limite: ler `clients.usuarios_liberados` e remover hardcoded.
  - Criação/edição: sempre gravar `client_id`.
- Painel de Controle (KPIs):
  - Todas as queries de métricas (incidentes, documentos, auditorias, treinamentos, etc.) com `client_id` e retornos zero-safe.
- Configurações e Logomarca:
  - Campo `clients.brand_logo_url` (padrão `NULL`). Habilitar upload em bucket `branding/<client_id>/logo.*`.
  - UI: esconder logo quando `NULL`.
- Documentos/Auditorias/Outros módulos:
  - Remover qualquer mock.
  - Aplicar `client_id` em todas as consultas.

3. Fail-safe Global
- Implementar `supabaseClientTenantGuard(query, clientId)` que rejeita execução sem `client_id`.
- Revisar funções Edge: validar `client_id` do payload com `client_slug` e bloquear se divergente.

4. Políticas RLS
- Reforçar RLS em tabelas de dados (ex.: `users_auth`, `documents`, `audits`, etc.):
  - SELECT: `auth.role() = 'service_role' OR client_id = current_setting('request.jwt.claims', true)::jsonb->>'client_id'`.
  - INSERT/UPDATE/DELETE: checar `client_id` do registro.
- Funções administrativas (Service Role) continuam, mas sempre exigem `client_id`/`client_slug` e validam no backend.

5. Reset de Dados para Clientes Novos
- Edge Function de saneamento para `client_id` alvo:
  - Apagar/zerar tabelas operacionais (`users_auth` exceto master, documentos, auditorias, indicadores, etc.).
  - Manter somente o master.
- Executar para os dois clientes reportados.

6. Testes e Validação
- Fluxo: criar cliente novo → login master → Painel vazio (KPIs em zero) → Usuários apenas master → sem logomarca.
- E2E: slug `bio-condominio` e outro cliente; verificar isolamento cruzado.

## Escopo de Arquivos/Locais (referências atuais)
- `src/pages/admin/ClientsList.tsx`: usa `admin-clients-list` (ok).
- `src/components/admin/client-list/ClientTableRow.tsx`: ações master.
- `src/providers/AuthProvider.tsx` e `src/pages/auth/AuthLogin.tsx`: captura do `tenant`.
- `src/services/auth/loginService.ts` e `isodoc_vercel/src/services/auth/loginService.ts`: fluxo de autenticação.
- Módulos de dados (ex.: `src/pages/users/*`, `src/components/*`): garantir `client_id` em todas.

## Entregáveis
- Tenant guard central no front + uso obrigatório.
- Queries com `client_id` em todos os módulos.
- UI de logomarca baseada em `clients.brand_logo_url` com fallback `NULL`.
- RLS fortalecida e funções Edge com validação de tenant.
- Reset executado nos clientes reportados.
- Testes E2E comprovando isolamento.

## Pedido de Confirmação
- Posso iniciar a implementação conforme acima, aplicar o reset nos dois clientes e te apresentar uma verificação ao vivo dos módulos (Painel, Usuários, Configurações/Logomarca, Auditorias, Documentos)?