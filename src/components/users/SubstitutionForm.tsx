
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { searchUsers, substituteUser, getUserById } from "@/services/users";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ProfileWithEmail, User } from "@/types/user";

interface SubstitutionFormProps {
  onSuccess: () => void;
  initialUserId: string | null;
}

export function SubstitutionForm({ onSuccess, initialUserId }: SubstitutionFormProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [initialUser, setInitialUser] = useState<User | null>(null);
  const [transferNC, setTransferNC] = useState(true);
  const [transferDocuments, setTransferDocuments] = useState(true);
  const [transferSuppliers, setTransferSuppliers] = useState(false);
  const [transferIndicators, setTransferIndicators] = useState(true);
  const [transferProcesses, setTransferProcesses] = useState(true);
  const [transferAudits, setTransferAudits] = useState(false);
  const [sendInvite, setSendInvite] = useState(true);
  
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setIsLoading(true);
        // Buscar usuários ativos
        const activeUsers = await searchUsers("", "Active");
        console.log("Usuários ativos carregados:", activeUsers);
        setUsers(activeUsers);
        
        // Se temos um usuário inicial, carregar seus detalhes
        if (initialUserId) {
          const user = await getUserById(initialUserId);
          console.log("Detalhes do usuário inicial:", user);
          if (user) {
            setInitialUser(user);
          }
        }
      } catch (error) {
        console.error("Erro ao carregar usuários:", error);
        toast.error("Falha ao carregar lista de usuários");
      } finally {
        setIsLoading(false);
      }
    };
    
    loadUsers();
  }, [initialUserId]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!initialUserId || !selectedUserId) {
      toast.error("Selecione um usuário para substituição");
      return;
    }
    
    if (!reason.trim()) {
      toast.error("Informe o motivo da substituição");
      return;
    }
    
    try {
      setIsLoading(true);
      const result = await substituteUser(initialUserId, selectedUserId, reason);
      
      if (result.success) {
        toast.success("Usuário substituído com sucesso");
        if (transferNC || transferDocuments || transferSuppliers) {
          const modules = [] as string[];
          if (transferNC) modules.push('non_conformities');
          if (transferDocuments) modules.push('documents');
          if (transferSuppliers) modules.push('suppliers');
          if (transferIndicators) modules.push('indicators');
          if (transferProcesses) modules.push('processes');
          if (transferAudits) modules.push('audits');
          const { data, error } = await (supabase as any).functions.invoke('user-reassign', {
            body: { from_user_id: initialUserId, to_user_id: selectedUserId, modules }
          });
          if (error) {
            toast.error("Falha ao transferir responsabilidades");
          } else {
            toast.success("Responsabilidades transferidas");
            setReport(data?.result || data || {});
          }
        }
        if (sendInvite && selectedUserId) {
          const target = users.find(u => u.id === selectedUserId);
          if (target?.email) {
            try {
              await (supabase as any).functions.invoke('user-invite', { body: { email: target.email, username: target.username, message: reason } });
              toast.success('Convite enviado ao novo titular');
            } catch (e: any) {
              toast.error(e?.message || 'Falha ao enviar convite');
            }
          }
        }
        if (!transferNC && !transferDocuments && !transferSuppliers && !transferIndicators && !transferProcesses && !transferAudits) {
          onSuccess();
        }
      } else {
        toast.error(`Falha na substituição: ${result.message}`);
      }
    } catch (error: any) {
      console.error("Erro na substituição:", error);
      toast.error(`Erro: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!initialUserId) {
    return <div>Nenhum usuário selecionado para substituição.</div>;
  }
  
  const [report, setReport] = useState<any | null>(null);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="current-user">Usuário atual</Label>
        <div className="p-2 border rounded-md bg-muted/30">
          {initialUser ? (
            <div>
              <p className="font-medium">{initialUser.username}</p>
              <p className="text-sm text-muted-foreground">{initialUser.email}</p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Carregando...</p>
          )}
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="new-user">Novo usuário</Label>
        <Select 
          value={selectedUserId || ""} 
          onValueChange={setSelectedUserId}
          disabled={isLoading}
        >
          <SelectTrigger id="new-user">
            <SelectValue placeholder="Selecione o novo usuário" />
          </SelectTrigger>
          <SelectContent>
            {users.filter(user => user.id !== initialUserId && user.active).map(user => (
              <SelectItem key={user.id} value={user.id}>
                {user.username} ({user.email})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="reason">Motivo da substituição</Label>
        <Textarea
          id="reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Informe o motivo da substituição"
          disabled={isLoading}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox checked={transferNC} onCheckedChange={(v)=> setTransferNC(v===true)} />
          <Label>Transferir responsabilidades em Não Conformidades</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox checked={transferDocuments} onCheckedChange={(v)=> setTransferDocuments(v===true)} />
          <Label>Transferir revisores/aprovadores em Documentos</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox checked={transferIndicators} onCheckedChange={(v)=> setTransferIndicators(v===true)} />
          <Label>Transferir responsáveis de Indicadores</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox checked={transferProcesses} onCheckedChange={(v)=> setTransferProcesses(v===true)} />
          <Label>Transferir responsáveis de Processos (execuções e melhorias)</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox checked={transferSuppliers} onCheckedChange={(v)=> setTransferSuppliers(v===true)} />
          <Label>Transferir responsáveis em Avaliações de Fornecedores</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox checked={transferAudits} onCheckedChange={(v)=> setTransferAudits(v===true)} />
          <Label>Transferir responsáveis em Auditorias</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox checked={sendInvite} onCheckedChange={(v)=> setSendInvite(v===true)} />
          <Label>Enviar convite de acesso ao novo titular</Label>
        </div>
      </div>
      
      {!report ? (
        <Button 
          type="submit" 
          disabled={isLoading || !selectedUserId || !reason.trim()}
          className="w-full"
        >
          {isLoading ? "Processando..." : "Confirmar Substituição"}
        </Button>
      ) : (
        <div className="space-y-3">
          <div className="p-3 border rounded-md bg-muted/30">
            <p className="font-medium">Relatório de Migração</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 text-sm">
              {Object.entries(report || {}).map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="truncate mr-2">{k}</span>
                  <span className="font-mono">{Array.isArray(v) ? v.length : (typeof v === 'string' ? v : '')}</span>
                </div>
              ))}
            </div>
          </div>
          <Button type="button" className="w-full" onClick={onSuccess}>Concluir</Button>
        </div>
      )}
    </form>
  );
}
