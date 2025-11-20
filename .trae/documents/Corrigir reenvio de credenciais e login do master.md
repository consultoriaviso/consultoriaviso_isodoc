## Diagnóstico
- A mensagem vem do backend: `supabase/functions/auth-verify-login/index.ts:69-71` retorna `ok:false, message:'invalid credentials'` quando o `SHA-256` da senha informada não bate com o `users_auth.password_hash`.
- Há duas formas de “Reenviar credenciais” no admin:
  - Ação correta no item da tabela: `src/components/admin/client-list/ClientTableRow.tsx:76-97` gera uma senha temporária, chama `admin-set-master-password` para atualizar o `password_hash` e depois envia o e-mail.
  - Ação via página de lista: `isodoc_vercel/src/pages/admin/ClientsList.tsx:335-343` apenas chama `admin-resend-credentials` sem alterar a senha, o e-mail pode ser enviado sem uma senha válida salva.
- O endpoint de reenvio: `supabase/functions/admin-resend-credentials/index.ts:54-71` marca `pending_activation` e manda e-mail; não atualiza `password_hash`. Se for usado sozinho, a senha do e-mail pode não existir no banco.

## Confirmação
- Validar com o endpoint de diagnóstico: `supabase/functions/admin-debug-auth/index.ts:39-47`. Informar `tenant:'bio-condominio'`, `email:'biocondominio@gmail.com'` e a senha recebida; verificar `password_hash_equals`.
- Se `password_hash_equals:false`, o problema é exatamente esse descompasso entre a senha enviada e o `password_hash` salvo.

## Correção Definitiva
- Unificar o fluxo de “Reenviar credenciais (master)” para sempre atualizar a senha antes do e-mail:
  - Em `isodoc_vercel/src/pages/admin/ClientsList.tsx:335-343`, substituir a chamada direta de `admin-resend-credentials` por:
    - normalizar e-mail com `admin-normalize-master-email`;
    - gerar senha (`12` caracteres alfanuméricos, mesma lógica de `ClientTableRow.tsx:69-74`);
    - atualizar senha com `admin-set-master-password`;
    - enviar e-mail via `admin-resend-credentials` passando `temp_password`.
- Opcional: centralizar o gerador de senha temporária em um util compartilhado para evitar variações.
- Opcional: ajustar o texto exibido no login para português (“Credenciais inválidas”). `isodoc_vercel/src/services/auth/loginService.ts` onde hoje levanta `Error('Invalid credentials')`.

## Acesso Imediato (Workaround)
- No admin, usar a ação “Alterar senha (master)” ou a ação de linha “Reenviar credenciais (master)” que já executa `admin-set-master-password`. Depois entrar em `https://app.isodoc.com.br/bio-condominio` com `biocondominio@gmail.com` e a nova senha.
- Evitar copiar com espaços invisíveis; digitar a senha manualmente se necessário. O backend já faz `trim`, mas caracteres especiais copiados do e-mail podem ter espaços.

## Verificação
- Após aplicar a correção, usar `admin-debug-auth` para confirmar `password_hash_equals:true` com a senha enviada.
- Tentar login e garantir que a sessão seja criada sem erro.

Confirma aplicar essas mudanças?