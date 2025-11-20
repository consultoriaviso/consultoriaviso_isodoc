## Diagnóstico
- "Novo Cliente" não lista planos porque a tela carrega de `subscription_plans` (`ativo=true`) e, na prática, os cards exibidos no módulo "Planos e Assinaturas" são mockados/local e provavelmente não sincronizam com o banco.
- O módulo "Planos e Assinaturas" já tem lógica para ler/escrever em `subscription_plans`, mas precisa garantir persistência ao criar/editar/ativar/desativar.
- Financeiro deve refletir o valor do plano no cliente e controlar cobrança manual por status (`active`, `suspended`, `canceled`).

## Ajustes Propostos
### 1) Persistência de Planos
- Tornar o CRUD do módulo "Planos e Assinaturas" 100% persistente:
  - Criar/editar/desativar plano → `subscription_plans` (campos: `id`, `nome`, `usuarios_inclusos`, `preco_mensal`, `descricao`, `ativo`).
  - Remover exibição mock como fonte primária; a UI deve sempre refletir o banco.
- Adicionar plano "Teste" com preço `0.00`, `usuarios_inclusos` ajustável, `ativo=true`.
- (Opcional) Suportar upload (logo/arquivo do plano): criar coluna `media_url` e bucket `plans` no Storage; UI com upload simples.

### 2) Integração no Cadastro de Cliente
- "Novo Cliente" → dropdown carrega `subscription_plans` (`ativo=true`) e exibe `nome` + `preco_mensal`.
- Ao selecionar plano:
  - Preenche automaticamente `usuarios_liberados` do cliente com base no plano.
  - Persiste no cliente (`clients.plano`), `usuarios_liberados`, `data_vencimento`.

### 3) Financeiro (manual, sem Stripe)
- Criação/atualização de cliente:
  - Gerar registro em `payment_transactions` com valor = `preco_mensal` do plano, `status='pending'` ou `approved` (quando plano `0.00`/teste).
  - Atualizar `clients.payment_status` e `subscription_status` conforme ação do admin.
- Suspensão/cancelamento:
  - Ação no Admin muda `clients.subscription_status` (`suspended`/`canceled`) e deixa de gerar transações futuras.
  - Transações existentes podem ser marcadas como `voided`/`canceled`.
- Relatórios do módulo Financeiro passam a ler dessas tabelas/colunas.

### 4) RLS e Acesso
- Confirmar RLS de `subscription_plans` (`SELECT/INSERT/UPDATE/DELETE` com `auth.uid()!=NULL`) para o Admin logado.
- Se necessário, ações administrativas críticas via Edge Function com `service_role` para evitar bloqueios de RLS.

### 5) Validação
- Criar plano "Teste" (R$0,00) no módulo.
- Cadastrar um cliente escolhendo "Teste" → deve salvar e enviar e‑mail master.
- Tela Financeiro mostra receita `0` e assinatura criada com plano "Teste".
- Suspender/cancelar cliente no Admin → status e transações atualizados e cobrança manual interrompida.

## Entregáveis
- CRUD de planos persistente.
- Dropdown de planos em "Novo Cliente" populado do banco.
- Plano "Teste" (R$0,00) disponível.
- Fluxo Financeiro manual integrado com plano/cliente.

Posso implementar esses ajustes agora, publicar e te entregar os testes passo a passo (criação de plano, cadastro de cliente, financeiro e suspensão). Confirma?