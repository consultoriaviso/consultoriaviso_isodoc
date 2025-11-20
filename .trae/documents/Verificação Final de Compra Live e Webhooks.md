## Escopo
- Validar ponta a ponta o fluxo de compra Live (Basic, Professional, Enterprise) via landing page e via chamadas diretas.
- Confirmar processamento do webhook Stripe, criação/atualização de cliente, transação e usuário master.
- Garantir que os botões “Assinar Agora” em produção estão corretos.

## Pré‑Checagens
- Confirmar variáveis Live nas Functions: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_*.
- Conferir endpoint do webhook ativo no Stripe para o projeto Live.
- Verificar que o app usa success_url/cancel_url: `/payment/success` e `/payment/failure`.

## Testes de Compra
- A partir da landing `https://app.isodoc.com.br/`:
  - Acionar “Assinar Agora” de cada plano e garantir que o app chama `stripe-create-checkout` com: `plan`, `client_id`, `customer_email` e metadados (empresa e, se disponível, `password_hash`).
- Sessões manuais (fallback) para cada plano:
  - Basic: criar sessão e concluir com cartão real Live.
  - Professional: criar sessão e concluir.
  - Enterprise: criar sessão e concluir.

## Monitoramento dos Webhooks
- Stripe → Developers → Events: capturar `checkout.session.completed` para cada sessão; anotar `event.id` e timestamp.
- Supabase → Logs das Edge Functions: coletar logs de `stripe-webhook` (status 200/erro e payload resumido).

## Verificações no Banco
- Tabela `payment_transactions`:
  - Registro com `client_id`, `amount`, `status=approved`, `external_reference`.
- Tabela `clients`:
  - Atualização de `subscription_status=active`, `payment_status=paid`, `plano`, `last_payment_date` e `url_personalizada`.
- Tabela `client_contacts`:
  - Contato master inserido/atualizado com e‑mail do responsável.
- Tabela `users_auth`:
  - Usuário master criado/ativado quando `password_hash` é enviado; sem hash, manter orientação por reset de senha.

## E‑mail de Boas‑Vindas
- Confirmar envio pelo Resend (API Key ativa):
  - Conteúdo com link para `/auth` e orientação para login/reset de senha.
  - Endereço de remetente `no-reply@app.isodoc.com.br`.

## UI & Rotas
- Após sucesso, confirmar redirecionamento e mensagem de sucesso em `/payment/success`.
- Acessar `/dashboard` do cliente; confirmar isolamento por `client_id`.
- Verificar que em contexto de tenant, rotas `/partner/*` são bloqueadas e menu permanece de cliente.

## Critérios de Aceite
- 3 sessões (Basic, Professional, Enterprise) concluídas e registradas.
- 3 eventos de webhook confirmados e processados com sucesso (status 200).
- Tabelas atualizadas conforme esperado.
- E‑mail de boas‑vindas enviado.
- Landing “Assinar Agora” funcionando com parâmetros corretos.

## Entregáveis
- IDs das sessões (`cs_live_...`) e URLs.
- IDs dos eventos de webhook e logs da function.
- Confirmações de registros nas tabelas citadas.
- Evidência do e‑mail enviado.

## Contingência
- Em caso de erro no webhook: reprocessar evento pelo painel Stripe.
- Em falta de `password_hash`: enviar e‑mail de instrução de redefinição de senha; validar reset.

Confirme para eu executar os testes e te enviar os resultados com logs e IDs.