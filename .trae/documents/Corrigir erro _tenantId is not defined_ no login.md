## Causa Raiz
- `isodoc_vercel/src/services/auth/loginService.ts` usa `tenantId` sem definir a variável nas chamadas às Edge Functions (linhas 21 e 78), gerando o erro em tempo de execução e bloqueando o fluxo (inclusive o fallback de admin).
- No mesmo arquivo, `const userData` é posteriormente reatribuído no bloco de debug, causando outro problema indicado no build.

## Alterações Propostas
1. Definir `tenantId` de forma segura dentro de `loginService.ts`:
   - `const tenantId = new URLSearchParams(window.location.search).get('tenant') || '';`
   - Alternativa: caso o app use rota `/{tenant}`, extrair o primeiro segmento do `pathname` quando não houver query.
2. Usar `tenantId` nas chamadas:
   - `functions.invoke('auth-verify-login', { body: { email, password, tenant: tenantId } })`
   - `functions.invoke('admin-debug-auth', { body: { email, password, tenant: tenantId } })`
3. Corrigir reatribuição de constante:
   - Trocar `const userData = ...` por `let userData = ...` antes de potencial reatribuição no bloco de debug.

## Validação
- Login admin: `consultoriaviso@gmail.com` com `admin123` deve abrir `/admin` sem erro de tenant.
- Login tenant: `https://app.isodoc.com.br/auth?tenant=bio-condominio` com as credenciais recém reenviadas deve funcionar; caso falhe, usar `admin-debug-auth` para confirmar `password_hash_equals:true`.

## Risco e Escopo
- Mudança localizada, sem impacto em outros módulos.
- Compatível com ambientes de produção; se `tenant` não estiver presente, envia string vazia e o backend ignora.

Posso aplicar agora e publicar.