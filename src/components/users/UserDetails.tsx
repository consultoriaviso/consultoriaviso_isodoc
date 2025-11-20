import { useState, useEffect } from "react";
import { getUserById, getUserSubstitutionHistory } from "@/services/users";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { UserWithFullDetails, UserSubstitution } from "@/types/users";

interface UserDetailsProps {
  userId: string;
}

export function UserDetails({ userId }: UserDetailsProps) {
  const [user, setUser] = useState<UserWithFullDetails | null>(null);
  const [substitutions, setSubstitutions] = useState<UserSubstitution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchUserDetails = async () => {
      if (!userId) {
        setError("ID de usuário não fornecido");
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      setError(null);
      
      try {
        // Buscar detalhes do usuário
        const userData = await getUserById(userId);
        if (!userData) {
          throw new Error("Usuário não encontrado");
        }
        
        setUser(userData as UserWithFullDetails);
        
        // Buscar histórico de substituições
        const substitutionHistoryRaw = await getUserSubstitutionHistory(userId);
        // Ensure all keys exist for UserSubstitution (fallback to empty string if missing)
        const substitutionHistory: UserSubstitution[] = (substitutionHistoryRaw || []).map((i: any) => ({
          id: i.id,
          email: i.email,
          previous_user_id: i.previous_user_id,
          new_user_id: i.new_user_id,
          previous_username: i.previous_username || "",
          new_username: i.new_username || "",
          substituted_at: i.substituted_at,
        }));
        setSubstitutions(substitutionHistory);
      } catch (err: any) {
        console.error("Erro ao carregar detalhes do usuário:", err);
        setError(err.message || "Falha ao carregar dados do usuário");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserDetails();
  }, [userId]);
  
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert variant="destructive">
        <Info className="h-4 w-4" />
        <AlertTitle>Erro</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  
  if (!user) {
    return (
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Sem dados</AlertTitle>
        <AlertDescription>Nenhuma informação encontrada para este usuário.</AlertDescription>
      </Alert>
    );
  }
  
  return (
    <Tabs defaultValue="details">
      <TabsList className="mb-4">
        <TabsTrigger value="details">Detalhes</TabsTrigger>
        <TabsTrigger value="substitutions">Substituições</TabsTrigger>
      </TabsList>
      
      <TabsContent value="details" className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-gray-500">Nome de Usuário</h3>
            <p className="mt-1">{user.username}</p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-500">Email</h3>
            <p className="mt-1">{user.email}</p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-500">Papel</h3>
            <p className="mt-1">{user.role}</p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-500">Status</h3>
            <p className="mt-1">
              <span className={user.active ? "text-green-600" : "text-red-600"}>
                {user.active ? "Ativo" : "Inativo"}
              </span>
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-500">Data de Criação</h3>
            <p className="mt-1">{user.created_at ? formatDate(new Date(user.created_at)) : "N/A"}</p>
          </div>
        </div>
      </TabsContent>
      
      <TabsContent value="substitutions">
        {substitutions.length === 0 ? (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Sem substitutições</AlertTitle>
            <AlertDescription>Este usuário não possui histórico de substituições.</AlertDescription>
          </Alert>
        ) : (
          <div className="border rounded-md">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usuário Relacionado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {substitutions.map((sub) => (
                  <tr key={sub.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sub.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sub.previous_user_id === userId ? "Substituído por" : "Substitui"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sub.previous_user_id === userId 
                        ? sub.new_username || "Usuário Desconhecido" 
                        : sub.previous_username || "Usuário Desconhecido"
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(new Date(sub.substituted_at))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
