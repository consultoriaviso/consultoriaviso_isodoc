## Hipótese
- A Edge Function `admin-clients-list` está executando sem `SUPABASE_SERVICE_ROLE_KEY`/`SUPABASE_URL` corretos e consulta um projeto/banco sem dados, retornando lista vazia.

## Ações
1. Configurar as variáveis de ambiente do projeto nas Edge Functions (produção):
   - `SUPABASE_URL=https://otbnzdpcdeokjlhcsbce.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY=<Service Role Key do projeto>`
   - Opcional: `APP_BASE_URL=https://app.isodoc.com.br`, `RESEND_API_KEY=<resend>`
2. Reimplantar as funções críticas:
   - `admin-clients-list`, `auth-verify-login`, `admin-set-master-password`, `admin-resend-credentials`, `admin-normalize-master-email`, `admin-client-bootstrap`, `admin-debug-auth`.
3. Verificação:
   - Invocar `admin-clients-list` e checar que retorna os dois registros.
   - Abrir “Clientes” no Admin e confirmar que “adviso” e “bio-condominio” aparecem.

## Observações
- O token `sbp_...` é usado para autenticar o CLI, mas o runtime das funções precisa do `SUPABASE_SERVICE_ROLE_KEY` (Settings → API → Service Role). Não é o mesmo token.
- Não há necessidade de alterar código do frontend; o ajuste é exclusivamente nas envs das Edge Functions.

Posso executar essa configuração e reimplantar agora.