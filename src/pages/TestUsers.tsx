import { useAuth } from "@/providers/AuthProvider";

export function TestUsers() {
  const { session, isLoading } = useAuth();

  console.log("TestUsers - Component rendered", { session, isLoading });

  if (isLoading) {
    return <div>Carregando auth...</div>;
  }

  if (!session) {
    return <div>Sem sessão ativa. Você precisa fazer login.</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Teste de Usuários</h1>
      <div className="space-y-2">
        <p><strong>Usuário:</strong> {session.username}</p>
        <p><strong>Email:</strong> {session.email}</p>
        <p><strong>Role:</strong> {session.role}</p>
        <p><strong>User ID:</strong> {session.user_id}</p>
      </div>
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Diagnóstico</h2>
        <p>✅ AuthProvider funcionando</p>
        <p>✅ Sessão carregada</p>
        <p>✅ Página renderizada</p>
      </div>
    </div>
  );
}