## Causa provável
- O link de checkout fornecido está inválido/expirado ou foi gerado em modo/teste diferente do ambiente atual. Sessões do Stripe podem ser invalidadas se reutilizadas, se a conta estiver com restrições ou se houve divergência de chaves/price IDs.

## Ações propostas
1) Regenerar sessão Live imediatamente
- Criar uma nova `checkout.session` para o plano escolhido (Basic) com `sk_live` e `price_live` já configurados.
- Garantir `success_url`/`cancel_url` corretos em https.
- Validar no Stripe (Logs → Event/Request) que a sessão está ativa e compartilhar a `url` nova.

2) Verificar a conta e o ambiente
- Confirmar que os `price_...` usados pertencem ao modo Live da mesma conta onde está o `sk_live`.
- Conferir capacidades da conta (pagamentos habilitados) e que não há restrição de país/moeda.

3) Conferência de variáveis de build
- Confirmar no projeto Vercel do domínio `app.isodoc.com.br` que `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão definidas em Production e aplicar redeploy.
- Garantir que o frontend usa `supabase.functions.invoke` para criar sessão com cabeçalhos injetados.

4) Validação ponta a ponta
- Clicar “Finalizar Compra” e observar Network: 200 com `{id, url}`.
- Abrir a página do Stripe (campos de cartão visíveis) e concluir.
- Acompanhar `checkout.session.completed` no webhook e confirmar atualização em `payment_transactions`/`clients`.

## Entregáveis
- Nova URL de checkout funcional (Live).
- IDs de sessão e eventos de webhook com status 200.
- Confirmações de banco e e‑mail de boas‑vindas.

Confirme para eu gerar o novo link agora e executar as verificações descritas. 