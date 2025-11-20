## Causa
- O erro 401 vem da Edge Function `stripe-create-checkout` sendo chamada sem cabeçalhos de autenticação (apikey/Authorization). O console mostra “No token found in localStorage” e o fetch direto falha; quando invocamos com `supabase.functions.invoke` e `apikey`, funciona.
- O erro `attachShadow already hosts a shadow tree` é de extensão de navegador (ex.: Weava/Grammarly) e não afeta o 401.

## Correções no Frontend
1) Atualizar chamada de checkout para usar o cliente Supabase:
- Substituir fetch direto por `supabase.functions.invoke('stripe-create-checkout', { body })`.
- Se mantiver fetch, incluir cabeçalhos: `Content-Type: application/json`, `apikey: VITE_SUPABASE_ANON_KEY`, `Authorization: Bearer VITE_SUPABASE_ANON_KEY`.
2) Garantir que o body inclua:
- `plan`, `success_url`, `cancel_url`, `client_id`, `customer_email`.
- Metadados necessários: `company_name`, `cnpj`, `trade_name`, `company_email`, `company_phone`, `responsible_*`, `custom_url`.
- (Opcional) `password_hash` SHA‑256 para criar o usuário master imediatamente: gerar hash no frontend e enviar.
3) Melhorar tratamento de erro:
- Exibir mensagem de `data.error` retornada pela function quando status ≠ 200.
- Logar a resposta completa para diagnóstico.

## Verificações
- Em `PlanPurchase` clicar “Finalizar Compra”:
  - Confirmar que a requisição inclui `apikey/Authorization` e retorna 200 com `id` e `url`.
  - Abrir a `url` de checkout (Live) e concluir pagamento.
- Monitorar webhook:
  - Conferir `checkout.session.completed` e status 200 na Edge Function.
- Banco:
  - `payment_transactions` atualizado.
  - `clients` e `client_contacts` criados/atualizados.
  - `users_auth` master criado se `password_hash` foi enviado; caso contrário, e‑mail orienta reset.

## UI/Extensões
- Desabilitar extensões que injetam shadow DOM durante o teste (Weava/Grammarly), para evitar ruído no console.

## Entregáveis
- Patch do serviço de Stripe no frontend.
- Logs das functions (200) e IDs das sessões.
- Confirmação dos registros no banco e do e‑mail de boas‑vindas.

Confirme para eu aplicar as mudanças no frontend e rodar a validação completa em produção.