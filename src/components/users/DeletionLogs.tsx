
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { DeletionLog } from "@/types/auth";
import { supabase } from "@/integrations/supabase/client";
import { SupabaseClientWithFunctions } from "@/types/supabase-extensions";

// Casting do cliente supabase para incluir funções personalizadas
const supabaseWithFunctions = supabase as unknown as SupabaseClientWithFunctions;

export function DeletionLogs() {
  const { data: logs, isLoading, error } = useQuery({
    queryKey: ["deletionLogs"],
    queryFn: async () => {
      try {
        const { data, error } = await supabaseWithFunctions.rpc('get_deletion_logs');
        
        if (error) {
          throw error;
        }
        
        return data as DeletionLog[] || [];
      } catch (err) {
        console.error("Erro ao buscar logs de exclusão:", err);
        return [] as DeletionLog[];
      }
    },
  });
  
  if (isLoading) {
    return <div className="text-center py-10">Carregando logs de exclusão...</div>;
  }
  
  if (error) {
    return <div className="text-center py-10 text-red-500">Erro ao carregar logs de exclusão</div>;
  }
  
  if (!logs || logs.length === 0) {
    return <div className="text-center py-10">Nenhum registro de exclusão encontrado</div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Registros de Exclusão</h2>
      
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="p-3 text-left">Data</th>
              <th className="p-3 text-left">Usuário</th>
              <th className="p-3 text-left">Registro</th>
              <th className="p-3 text-left">Motivo</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t hover:bg-muted/50">
                <td className="p-3">
                  {format(new Date(log.created_at), "dd/MM/yyyy HH:mm")}
                </td>
                <td className="p-3">
                  {log.users_auth?.username || "Desconhecido"}
                  <div className="text-xs text-muted-foreground">
                    {log.users_auth?.email}
                  </div>
                </td>
                <td className="p-3">
                  <div className="font-medium">
                    {log.record_data?.username || log.record_id}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {log.table_name}
                  </div>
                </td>
                <td className="p-3">{log.reason || "Não informado"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
