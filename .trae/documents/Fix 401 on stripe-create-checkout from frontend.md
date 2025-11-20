## Diagnóstico
- A função `stripe-create-checkout` em Supabase retorna 401 quando chamada sem cabeçalhos de autenticação (`Authorization`/`apikey`), mesmo com `verify_jwt=false`.
- O console mostra repetidos 401 e um erro visual de extensão (`attachShadow`) que não impacta o checkout.
- Precisamos garantir que o frontend sempre chame `stripe-create-checkout` via `supabase.functions.invoke` com os cabeçalhos corretos.

## Mudanças propostas (frontend)
1) Serviço Stripe
- Garantir que `src/services/stripe/stripeService.ts` use `supabase.functions.invoke('stripe-create-checkout', { body, headers })` com:
  - `Authorization: Bearer VITE_SUPABASE_ANON_KEY`
  - `apikey: VITE_SUPABASE_ANON_KEY`
- Tratar respostas de erro e exibir `data.error` para diagnóstico.

2) Tela de compra
- Confirmar que `PlanPurchase` está importando o serviço certo e passando todos metadados exigidos (empresa, responsável, senha hash, URLs de sucesso/cancelamento).
- Opcional: log detalhado no DevTools quando status ≠ 200.

3) Validação
- Após aplicar:
  - Verificar no DevTools → Network que `stripe-create-checkout` retorna 200 com `url` e `id`.
  - Abrir a `url` do Stripe e confirmar campos de cartão.
  - Concluir pagamento e validar webhook (200) e atualizações no banco.

## Entregáveis
- Patch no serviço Stripe com cabeçalhos corretos.
- Evidência do retorno 200 e abertura do Stripe (screenshot/IDs).
- Logs dos webhooks e confirmações de banco.

Confirme para eu aplicar o patch (adição do header `apikey` e reforço de tratamento de erro) e validar em produção.