import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function UsersSimple() {
  const { session } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from("users_auth")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erro ao buscar usuários:", error);
      } else {
        setUsers(data || []);
      }
    } catch (err) {
      console.error("Erro inesperado:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold mb-8">Gestão de Usuários (Simples)</h1>
        
        {session && (
          <div className="mb-6 p-4 bg-green-50 rounded-lg">
            <p>✅ Usuário logado: {session.username} ({session.role})</p>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Lista de Usuários</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Carregando usuários...</p>
            ) : (
              <div className="space-y-2">
                {users.length === 0 ? (
                  <p>Nenhum usuário encontrado</p>
                ) : (
                  users.map((user) => (
                    <div key={user.id} className="p-3 border rounded">
                      <p><strong>Nome:</strong> {user.username}</p>
                      <p><strong>Email:</strong> {user.email}</p>
                      <p><strong>Role:</strong> {user.role}</p>
                      <p><strong>Status:</strong> {user.active ? "Ativo" : "Inativo"}</p>
                    </div>
                  ))
                )}
              </div>
            )}
            <Button onClick={fetchUsers} className="mt-4">
              Recarregar
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}