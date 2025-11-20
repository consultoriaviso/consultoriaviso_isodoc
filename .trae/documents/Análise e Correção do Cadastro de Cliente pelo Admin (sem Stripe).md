## Análise do Estado Atual
- **Tela Admin**: `App.tsx` tem rotas `/admin/clients` e `/admin/clients/new`. A página `src/pages/admin/NewClient.tsx` carrega planos de `subscription_plans`, gera `url_personalizada` (slug) e envia o formulário.
- **Fluxo de envio**: `NewClient.tsx` usa `useClientRegistration` que chama `supabase.rpc('register_complete_client', ...)`.
- **RPC register_complete_client**: definido na migration `20250615031813-...sql`. Faz:
  - Geração de `custom_url` via `generate_custom_url(p_nome_fantasia)`.
  - Inserção em `clients` (inclui `url_personalizada`, `plano`, `usuarios_liberados`, `status`).
  - Inserção de contatos em `client_contacts`.
  - Retorna `{ success, client_id, url_personalizada }`.
- **Lacunas do fluxo atual**:
  - **Não cria usuário master em `users_auth`** (sem login possível).
  - **Não envia e‑mail** (o hook `sendMasterUserEmail` é apenas simulado).
  - **URL personalizada**: a página monta `isodoc.com.br/<slug>` mas o RPC retorna `'isodoc.com.br/' || custom_url`; há risco de inconsistências se o frontend e o backend gerarem valores diferentes.
  - **Vínculo de plano/assinatura**: o RPC grava `plano` e `usuarios_liberados`, mas não há cobrança; isso é aceitável para o modo manual.
- **Funções existentes úteis**:
  - `supabase/functions/admin-client-bootstrap`: cria `clients`, **cria usuário master com `password_hash`**, assegura `url_personalizada` única, marca `subscription_status/payment_status` como active/paid e **envia e‑mail via Resend** com link de login (`APP_BASE_URL + /auth`).
  - `supabase/functions/admin-create-client`: cria cliente e vincula usuário (se existir ou recebendo `password_hash`), mas **não** trata `url_personalizada` nem e-mail.
- **Integração Resend**: `admin-client-bootstrap` já envia e‑mail (usa `RESEND_API_KEY`).

## Impacto
- O cadastro pelo admin **grava cliente e contatos**, porém **não permite acesso** (sem usuário master e e‑mail real). Isso explica a lista de clientes vazia/usabilidade limitada.
- Com o Stripe fora do fluxo, precisamos que o admin **complete**: cliente, usuário master, e‑mail com link personalizado e senha temporária.

## Plano de Correção (sem Stripe)
1) **Unificar fluxo no backend**
- Usar a Edge Function `admin-client-bootstrap` como API oficial para cadastro pelo admin.
- Ajustar para **gerar senha temporária no servidor** quando não for informada (evita campo de senha no admin).
- Garantir que o e‑mail via Resend contenha:
  - Link de login: `https://app.isodoc.com.br/auth?tenant=<slug>`.
  - Usuário: e‑mail do contato master.
  - Senha temporária (gerada no backend).
- Validar `APP_BASE_URL`, `SUPABASE_URL/SERVICE_ROLE_KEY`, `RESEND_API_KEY` no ambiente.

2) **Atualizar `NewClient.tsx`**
- Substituir chamada ao RPC por chamada à **`admin-client-bootstrap`** enviando:
  - `name`, `trade_name`, `plan`, `email` do contato master, `cnpj`, `custom_url`.
  - Não enviar `password`; backend gera.
- Remover a geração de `isodoc.com.br/<slug>` no frontend; enviar apenas o **slug** (ex.: `nome-da-empresa`). O backend assegura unicidade.
- Ao sucesso, mostrar confirmação com link `https://app.isodoc.com.br/auth?tenant=<slug>` e voltar à lista.

3) **Isolamento por tenant**
- Garantir que, ao receber o e‑mail, o cliente acesse via `?tenant=<slug>` e caia no **dashboard de cliente** (já corrigido: bloqueio de rotas `/partner/*` quando `tenantId` presente).
- Já validado: módulos de auditoria usam `client_id` para filtro; ao criar pelo bootstrap, `users_auth.client_id` é preenchido, mantendo isolamento.

4) **Admin – cobrança manual**
- Manter `plano` e `usuarios_liberados` no cliente.
- Deixar `payment_status` e `subscription_status` como `active/paid` (ou `pending`) conforme escolha do admin; campo pode ser ajustado no formulário.

5) **E‑mail (Resend)**
- Usar `RESEND_API_KEY` fornecida.
- Template simples existente em `admin-client-bootstrap` já atende; apenas ajustar URL de login para `?tenant=<slug>`.

6) **Validação End‑to‑End**
- Cadastrar cliente pelo admin.
- Checar criação em `clients`, `client_contacts`, `users_auth`.
- Confirmar recebimento de e‑mail.
- Acessar `https://app.isodoc.com.br/auth?tenant=<slug>` e fazer login master.
- Garantir que a área do cliente está limpa e isolada (sem dados de exemplo/mistura).

## Entregáveis
- Fluxo funcional de cadastro via admin (sem Stripe): cliente, usuário master, e‑mail com link personalizado e senha.
- Documentação breve do fluxo e variáveis de ambiente necessárias.

## Observações de Segurança
- Senha temporária gerada no backend; usuário deve trocá‑la após o primeiro login.
- Não expor chaves em código; manter em variáveis de ambiente (Supabase/Vercel).

Confirme para eu aplicar as mudanças (frontend → `NewClient.tsx/useClientRegistration` e backend → `admin-client-bootstrap`) e configurar as variáveis de ambiente, depois valido e te envio evidências do cadastro e do e‑mail.