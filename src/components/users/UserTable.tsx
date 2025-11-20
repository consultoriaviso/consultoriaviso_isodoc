import { User } from "@/types/auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Settings, RefreshCw } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/providers/AuthProvider";
import { useNavigate } from "react-router-dom";

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  selectedUserId: string | null;
  onViewDetails: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onSubstituteUser: (user: User) => void;
}

export function UserTable({
  users,
  isLoading,
  selectedUserId,
  onViewDetails,
  onToggleStatus,
  onSubstituteUser
}: UserTableProps) {
  const { session } = useAuth();
  const navigate = useNavigate();
  
  const getRoleBadge = (role: User['role']) => {
    const variants: Record<string, string> = {
      master: 'bg-purple-100 text-purple-800 border-purple-300',
      admin: 'bg-red-100 text-red-800 border-red-300',
      registrador: 'bg-blue-100 text-blue-800 border-blue-300',
      responsavel: 'bg-green-100 text-green-800 border-green-300',
      seguidor: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      visualizador: 'bg-gray-100 text-gray-800 border-gray-300'
    };
    
    const roleLabel: Record<string, string> = {
      master: 'Master',
      admin: 'Administrador',
      registrador: 'Registrador',
      responsavel: 'Responsável',
      seguidor: 'Seguidor',
      visualizador: 'Visualizador'
    };
    
    return (
      <Badge variant="outline" className={variants[role] || variants.visualizador}>
        {roleLabel[role] || role}
      </Badge>
    );
  };

  const isMaster = session?.role === 'master';
  const isSelf = (userId: string) => session?.user_id === userId;

  if (isLoading) {
    return <div className="py-8 text-center">Carregando usuários...</div>;
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome de Usuário</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Perfil</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Data de Criação</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-6">
                Nenhum usuário encontrado
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow 
                key={user.id}
                className={selectedUserId === user.id ? 'bg-primary/5' : ''}
              >
                <TableCell>{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{getRoleBadge(user.role)}</TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={user.active} 
                      onCheckedChange={() => onToggleStatus(user)} 
                      disabled={!isMaster || isSelf(user.id)}
                    />
                    <Badge variant={user.active ? "outline" : "destructive"} className={user.active ? "bg-green-100 text-green-800 border-green-300" : ""}>
                      {user.active ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/users/permissions/${user.id}`)}
                    >
                      <Settings className="h-4 w-4 mr-1" />
                      Permissões
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewDetails(user)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Detalhes
                    </Button>
                    
                    {isMaster && user.active && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onSubstituteUser(user)}
                        disabled={isSelf(user.id)}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Substituir
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
