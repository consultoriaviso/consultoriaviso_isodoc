## Objetivo
- Garantir que, ao acessar com `?tenant=...` ou via `/adviso`, todo o app opere no contexto do cliente: menu, rotas, componentes e role visual.
- Bloquear acesso ao painel/rotas de parceiro quando houver `tenantId` na sessão (mesmo que o usuário também seja um parceiro), e redirecionar para `"/dashboard"` se houver tentativa.

## Estratégia
- Centralizar a noção de "contexto de tenant" e torná-la uma regra de roteamento, não apenas visual.
- Adicionar guardas nas rotas (Partner) e nos componentes de layout (Sidebar, Navbar, ProfileMenu).
- Incluir `client_id` na sessão quando login vier do Edge Function e preservar `tenantId` durante a sessão.

## Alterações Planejadas
### 1) Utilitário de contexto do tenant
- Criar `src/hooks/useTenantContext.ts` com:
  - `getTenantId()` lendo `sessionStorage.tenantId`.
  - `isTenantContext()` retornando booleano.
- Usar este utilitário em componentes e guards.

### 2) Guardas de rota
- Criar `PartnerRoute` (novo componente) que envolve rotas de parceiro e:
  - Lê `isTenantContext()`; se true, faz `Navigate` para `"/dashboard"`.
  - Caso contrário, valida `session.role === 'partner'` (com exceção de `master`).
- Atualizar `src/App.tsx` para usar `PartnerRoute` nas rotas:
  - `/partner/dashboard`, `/partner/profile`, `/partner/new-client`.
- Onde existir `ProtectedRoute` com `requiredRole="partner"`, trocar para `PartnerRoute`.
- Referência atual das rotas: `src/App.tsx:117–131`.

### 3) ProtectedRoute: coerência com tenant
- Atualizar `src/components/auth/ProtectedRoute.tsx:29–35` para:
  - Se `isTenantContext()` e a rota alvo começa com `/partner/`, retornar `<Navigate to="/dashboard" />`.
  - Mantém validações de auth e role atuais.

### 4) Layout e menus
- Sidebar: já usa `SidebarNavigation` e troca menu por parceiro quando `session.role==='partner'`.
  - Fix: usar `isTenantContext()` para não exibir menu de parceiro quando houver tenant.
  - Arquivo: `src/components/layout/SidebarNavigation.tsx` (linhas 21–55).
- Navbar / UserProfileMenu: já ajustados parcialmente.
  - Garantir que `RoleBadge` mostre papel de usuário em tenant context e evitar links/menus que levem ao `/partner/*`.
  - Arquivos: `src/components/layout/Navbar.tsx`, `src/components/layout/UserProfileMenu.tsx`.

### 5) Login e sessão
- `AuthLogin`: já encaminha para `"/dashboard"` quando há `tenantId`.
  - Checar persistência do `tenantId` em `sessionStorage` e limpeza no logout (feito).
  - Arquivo: `src/pages/auth/AuthLogin.tsx`.
- `loginService`: manter `client_id` na sessão quando vier do Edge Function e papel "user" quando `tenantId` presente no caminho estático.
  - Arquivo: `src/services/auth/loginService.ts`.

## Testes & Validação
- Cenário A: `https://app.isodoc.com.br/auth?tenant=adviso` + `advocaciaviso@gmail.com / Teste@123`
  - Menu permanece de cliente, badge não mostra "Parceiro".
  - Qualquer tentativa de ir para `/partner/*` redireciona para `/dashboard`.
- Cenário B: Sem `tenant` + `advocaciaviso@gmail.com / admin123`
  - Carrega painel do parceiro e rotas `/partner/*` acessíveis normalmente.
- Cenário C: Admin SaaS `consultoriaviso@gmail.com`
  - Sem `tenant`, acesso admin normal.
- Teste manual de navegação entre itens do menu e refresh de página.

## Observações de Segurança
- Não expor `tenantId` em URLs além do necessário; manter em `sessionStorage` e limpar em logout.
- Usar `client_id` para filtrar dados nos módulos (já implementado nas auditorias; expandir gradualmente onde necessário).

## Rollback
- Alterações limitadas a guards e UI; rollback simples ao remover `PartnerRoute` e condicionais de `isTenantContext()` se necessário.

Confirme para eu aplicar as mudanças e fazer o deploy em produção. 