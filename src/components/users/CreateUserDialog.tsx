
import { useState } from "react";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { hashPassword } from "@/services/auth/passwordService";
import { useUserPlanLimits } from "@/hooks/useUserPlanLimits";
import { AlertTriangle } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";

interface CreateUserDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onUserCreated: () => void;
}

export function CreateUserDialog({
  isOpen,
  onOpenChange,
  onUserCreated,
}: CreateUserDialogProps) {
  console.log("CreateUserDialog - Rendered with isOpen:", isOpen);
  
  const [isLoading, setIsLoading] = useState(false);
  const { limits } = useUserPlanLimits();
  const { session } = useAuth();
  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
    role: "visualizador",
  });

  const resetForm = () => {
    setNewUser({
      username: "",
      email: "",
      password: "",
      fullName: "",
      role: "visualizador",
    });
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if Supabase is configured
    if (!isSupabaseConfigured()) {
      toast.error("Supabase não está configurado. Conecte o backend primeiro.");
      return;
    }
    
    // Check user limits before proceeding
    if (!limits.canCreateUser) {
      toast.error("Limite de usuários atingido. Faça upgrade do seu plano para adicionar mais usuários.");
      return;
    }
    // Only master can create users
    if (!session || session.role !== 'master') {
      toast.error("Apenas o usuário master pode criar novos usuários");
      return;
    }
    
    setIsLoading(true);
    console.log("CreateUserDialog - Attempting to create user:", newUser);

    try {
      if (!newUser.email || !newUser.username || !newUser.password) {
        throw new Error("E-mail, nome de usuário e senha são obrigatórios");
      }

      if (newUser.password.length < 8) {
        throw new Error("A senha deve ter pelo menos 8 caracteres");
      }

      // Check if email already exists
      const { data: existingUser } = await supabase
        .from('users_auth')
        .select('id')
        .eq('email', newUser.email)
        .single();
      
      if (existingUser) {
        throw new Error('Usuário com este e-mail já existe');
      }

      // Hash password
      const hashedPassword = await hashPassword(newUser.password);
      
      console.log("CreateUserDialog - Creating user with role:", newUser.role);
      
      // Create user
      const { error } = await supabase
        .from('users_auth')
        .insert({
          username: newUser.username,
          email: newUser.email,
          password_hash: hashedPassword,
          role: newUser.role,
          full_name: newUser.fullName,
          active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (error) {
        throw new Error(error.message);
      }
      
      console.log("CreateUserDialog - User created successfully");
      toast.success("Usuário criado com sucesso!");
      try {
        await (supabase as any).functions.invoke('user-invite', { body: { email: newUser.email, username: newUser.username } });
      } catch (e) {
        console.warn('Falha ao enviar e-mail de convite:', e);
      }
      resetForm();
      onOpenChange(false);
      onUserCreated();
    } catch (error: any) {
      console.error("Error creating user:", error);
      toast.error(error.message || "Erro ao criar usuário");
    } finally {
      setIsLoading(false);
    }
  };

  // Don't render if Supabase is not configured
  if (!isSupabaseConfigured()) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      console.log("CreateUserDialog - Dialog open state changing to:", open);
      if (!open) resetForm();
      onOpenChange(open);
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Criar Novo Usuário</DialogTitle>
          <DialogDescription>
            Preencha os dados abaixo para criar um novo usuário no sistema.
          </DialogDescription>
        </DialogHeader>
        
        {/* User limit warning */}
        {limits.isNearLimit && limits.canCreateUser && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
            <div className="flex items-center space-x-2 text-yellow-800 text-sm">
              <AlertTriangle className="h-4 w-4" />
              <span>Próximo do limite de usuários</span>
            </div>
            <p className="text-yellow-700 text-xs mt-1">
              Você está usando {limits.usedUsers} de {limits.userLimit} usuários disponíveis
            </p>
          </div>
        )}
        
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <Label htmlFor="username">Nome de Usuário</Label>
            <Input
              id="username"
              value={newUser.username}
              onChange={(e) =>
                setNewUser({ ...newUser, username: e.target.value })
              }
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <Label htmlFor="fullName">Nome Completo</Label>
            <Input
              id="fullName"
              value={newUser.fullName}
              onChange={(e) =>
                setNewUser({ ...newUser, fullName: e.target.value })
              }
              disabled={isLoading}
            />
          </div>
          <div>
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              value={newUser.password}
              onChange={(e) =>
                setNewUser({ ...newUser, password: e.target.value })
              }
              required
              disabled={isLoading}
              minLength={8}
            />
            <p className="text-xs text-gray-500 mt-1">
              A senha deve ter pelo menos 8 caracteres
            </p>
          </div>
          <div>
            <Label htmlFor="role">Perfil</Label>
            <Select
              value={newUser.role}
              onValueChange={(value) =>
                setNewUser({ ...newUser, role: value })
              }
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um perfil" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Administrador</SelectItem>
                <SelectItem value="registrador">Registrador</SelectItem>
                <SelectItem value="revisor">Revisor</SelectItem>
                <SelectItem value="responsavel">Responsável</SelectItem>
                <SelectItem value="seguidor">Seguidor</SelectItem>
                <SelectItem value="visualizador">Visualizador</SelectItem>
                <SelectItem value="master">Master</SelectItem>
              </SelectContent>
            </Select>
            <div className="text-xs text-gray-500 mt-1">
              <p><strong>Administrador:</strong> Acesso completo ao sistema</p>
              <p><strong>Registrador:</strong> Pode registrar novos itens e documentos</p>
              <p><strong>Revisor:</strong> Responsável por revisar documentos antes da aprovação</p>
              <p><strong>Responsável:</strong> Responsável pela aprovação de documentos</p>
              <p><strong>Seguidor:</strong> Recebe notificações sobre alterações</p>
              <p><strong>Visualizador:</strong> Acesso somente leitura</p>
              <p><strong>Master:</strong> Acesso total (com permissões de desenvolvedor)</p>
            </div>
          </div>
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading || !limits.canCreateUser || !session || session.role !== 'master'}
          >
            {isLoading ? "Criando..." : "Criar Usuário"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
