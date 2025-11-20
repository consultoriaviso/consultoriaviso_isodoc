
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { UserPermissionsPanel } from "@/components/users/UserPermissionsPanel";
import { User } from "@/types/auth";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export function UserPermissionsPage() {
  const { id } = useParams<{ id: string }>();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Verificar permissão e carregar dados do usuário
  useEffect(() => {
    // Verificar se o usuário está autenticado
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }
    
    // Verificar se o usuário tem permissão
    if (session.role !== 'master' && session.role !== 'admin') {
      toast.error("Você não tem permissão para gerenciar permissões");
      navigate("/users", { replace: true });
      return;
    }
    
    // Carregar dados do usuário
    if (id) {
      fetchUserDetails();
    } else {
      setError("ID de usuário não fornecido");
      setIsLoading(false);
    }
  }, [id, session, navigate]);

  // Buscar detalhes do usuário
  const fetchUserDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const baseUrl = import.meta.env.VITE_SUPABASE_URL as string;
      const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
      const fnUrl = `${baseUrl?.replace(/\/$/, "")}/functions/v1/admin-get-user`;
      const resp = await fetch(fnUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: anon, Authorization: `Bearer ${anon}` },
        body: JSON.stringify({ id })
      });
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(txt || `HTTP ${resp.status}`);
      }
      const json = await resp.json();
      const data = json?.user;

      if (data) {
        // Validate/convert role properly
        const allowedRoles = [
          "master", "admin", "responsavel", "registrador", "revisor", "seguidor",
          "visualizador", "partner", "partner_staff", "manager", "user"
        ] as const;
        
        // Type the role as string first, then check if it's in allowed roles
        const roleFromDb = data.role as string;
        const safeRole: import("@/types/auth").UserRole = allowedRoles.includes(roleFromDb as any)
          ? roleFromDb as import("@/types/auth").UserRole
          : "visualizador";

        setUser({
          id: data.id,
          username: data.username,
          name: data.full_name || data.username,
          email: data.email,
          role: safeRole,
          active: data.active,
          created_at: data.created_at
        });
      } else {
        setError("Usuário não encontrado");
      }
    } catch (error: any) {
      console.error("Erro ao buscar detalhes do usuário:", error);
      setError(error.message || "Não foi possível carregar os detalhes do usuário");
    } finally {
      setIsLoading(false);
    }
  };

  // Renderizar mensagem de erro
  if (error) {
    return (
      <Layout>
        <div className="container py-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erro</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => navigate("/users")}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Voltar para Usuários
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        <div className="flex items-center mb-8">
          <Button 
            variant="outline" 
            className="mr-4"
            onClick={() => navigate("/users")}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          
          <div>
            <h1 className="text-3xl font-bold">
              {isLoading ? "Carregando..." : `Permissões: ${user?.username}`}
            </h1>
            {user && (
              <p className="text-muted-foreground">
                {user.email} • {user.role}
              </p>
            )}
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          user && <UserPermissionsPanel userId={user.id} />
        )}
      </div>
    </Layout>
  );
}
