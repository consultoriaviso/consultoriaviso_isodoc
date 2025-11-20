
import { useState } from "react";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { User } from "@/types/auth";
import { 
  MoreHorizontal, 
  Search, 
  UserPlus, 
  Shield, 
  UserCheck, 
  UserX 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "sonner";
import { CreateUserDialog } from "./CreateUserDialog";
import { RoleBadge } from "../layout/RoleBadge";
import { UserLimitIndicator } from "./UserLimitIndicator";
import { UpgradeModal } from "./UpgradeModal";
import { useUserPlanLimits } from "@/hooks/useUserPlanLimits";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SubstitutionForm } from "./SubstitutionForm";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Trash } from "lucide-react";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";

interface UsersListProps {
  users: User[];
  onToggleUserStatus: (userId: string, currentStatus: boolean) => Promise<void>;
}

export function UsersList({ users, onToggleUserStatus }: UsersListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [onlyUnverified, setOnlyUnverified] = useState(false);
  const navigate = useNavigate();
  const { limits } = useUserPlanLimits();
  const { session } = useAuth();
  const [isSubDialogOpen, setIsSubDialogOpen] = useState(false);
  const [subInitialUserId, setSubInitialUserId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [depsSummary, setDepsSummary] = useState<any | null>(null);
  const [transferTargetId, setTransferTargetId] = useState<string>("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  
  console.log("UsersList - Component rendered with", users?.length || 0, "users");
  console.log("UsersList - isCreateDialogOpen:", isCreateDialogOpen);
  
  if (!Array.isArray(users)) {
    console.error("UsersList - Users is not an array:", users);
    return (
      <Card>
        <CardHeader>
          <CardTitle>Usuários</CardTitle>
          <CardDescription>Erro ao carregar usuários</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-red-500">
            Erro ao carregar lista de usuários. Tente novamente mais tarde.
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Filter users by search term (safely)
  const filteredUsers = users.filter(user => {
    if (!user) return false;
    
    const username = (user.username || "").toLowerCase();
    const email = (user.email || "").toLowerCase();
    const name = ((user.name || "")).toLowerCase();
    const role = (user.role || "").toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = username.includes(searchLower) || 
           email.includes(searchLower) || 
           name.includes(searchLower) || 
           role.includes(searchLower);
    const matchesVerification = onlyUnverified ? !user.verified : true;
    return matchesSearch && matchesVerification;
  });
  
  const handleManagePermissions = (userId: string) => {
    console.log("UsersList - Navigating to user permissions", userId);
    navigate(`/users/permissions/${userId}`);
  };

  const handleOpenSubstitution = (userId: string) => {
    if (!session || session.role !== 'master') {
      toast.error("Apenas o usuário master pode substituir usuários");
      return;
    }
    setSubInitialUserId(userId);
    setIsSubDialogOpen(true);
  };

  const handleResendInvite = async (user: User) => {
    try {
      if (user.verified) {
        toast.success("Usuário já verificado");
        return;
      }
      const { error } = await (supabase as any).functions.invoke('user-invite', {
        body: { email: user.email, username: user.username, message: "Confirme seu e-mail para acessar o ISODOC" }
      });
      if (error) {
        toast.error(error.message || "Falha ao reenviar convite");
      } else {
        toast.success("Convite reenviado");
      }
    } catch (e: any) {
      toast.error(e?.message || "Erro ao reenviar convite");
    }
  };

  const openDeleteDialog = (user: User) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
    setDepsSummary(null);
    setTransferTargetId("");
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      setDeleteBusy(true);
      const { data, error } = await (supabase as any).functions.invoke('admin-delete-user', {
        body: transferTargetId ? { user_id: userToDelete.id, transfer_to_user_id: transferTargetId, force: true } : { user_id: userToDelete.id, force: true }
      });
      if (error) {
        const msg = error.message || '';
        if (msg.includes('dependencies_found')) {
          setDepsSummary(error.details || data?.details || null);
          toast.info('Usuário possui dependências. Selecione um usuário para transferir.');
        } else {
          toast.error(error.message || 'Falha ao excluir usuário');
        }
      } else {
        toast.success('Usuário excluído com sucesso');
        setIsDeleteDialogOpen(false);
        setUserToDelete(null);
        setDepsSummary(null);
        setTransferTargetId("");
        window.location.reload();
      }
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao excluir usuário');
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleUserCreated = () => {
    console.log("UsersList - User created successfully");
    toast.success("Usuário criado com sucesso!");
    // Trigger a refresh of the users list
    window.location.reload();
  };

  const handleOpenCreateDialog = () => {
    console.log("UsersList - Opening create dialog");
    if (!session || session.role !== 'master') {
      toast.error("Apenas o usuário master pode criar usuários");
      return;
    }
    
    // Check if user can create new users
    if (!limits.canCreateUser) {
      console.log("UsersList - Cannot create user, showing upgrade modal");
      setIsUpgradeModalOpen(true);
      return;
    }
    
    setIsCreateDialogOpen(true);
  };
  
  // Compute sequential code starting at 1; master should be 001
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (a.role === 'master') return -1;
    if (b.role === 'master') return 1;
    const da = a.created_at ? new Date(a.created_at).getTime() : 0;
    const db = b.created_at ? new Date(b.created_at).getTime() : 0;
    return da - db;
  });

  return (
    <div className="space-y-6">
      {/* User Limit Indicator */}
      <UserLimitIndicator />
      
      <Card>
        <CardHeader>
          <div className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Usuários</CardTitle>
              <CardDescription>
                Gerencie os usuários e suas permissões no sistema
              </CardDescription>
            </div>
            <Button 
              onClick={handleOpenCreateDialog}
              disabled={!limits.canCreateUser || !session || session.role !== 'master'}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Novo Usuário
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="mb-4">
            <div className="relative w-full md:w-72">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar usuários..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Badge variant={onlyUnverified ? "warning" : "outline"} className="cursor-pointer" onClick={()=> setOnlyUnverified(!onlyUnverified)}>
                {onlyUnverified ? "Filtrando: Não verificados" : "Mostrar todos"}
              </Badge>
            </div>
          </div>
          
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Verificação</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Nenhum usuário encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedUsers.map((user, idx) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-mono">{String(idx + 1).padStart(3, '0')}</TableCell>
                      <TableCell className="font-medium">{user.username || 'N/A'}</TableCell>
                      <TableCell>{user.email || 'N/A'}</TableCell>
                      <TableCell>
                        <RoleBadge role={user.role || 'visualizador'} />
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={user.active ? "success" : "destructive"}
                        >
                          {user.active ? "Ativo" : "Inativo"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.verified ? "success" : "warning"}>
                          {user.verified ? "Verificado" : "Pendente"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Abrir menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleManagePermissions(user.id)}>
                              <Shield className="mr-2 h-4 w-4" />
                              Permissões
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleResendInvite(user)}>
                              <Mail className="mr-2 h-4 w-4" />
                              Reenviar Convite
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenSubstitution(user.id)}>
                              <UserX className="mr-2 h-4 w-4" />
                              Substituir
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openDeleteDialog(user)} className="text-red-600">
                              <Trash className="mr-2 h-4 w-4" />
                              Excluir
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => onToggleUserStatus(user.id, user.active)}
                            >
                              {user.active ? (
                                <>
                                  <UserX className="mr-2 h-4 w-4" />
                                  Desativar
                                </>
                              ) : (
                                <>
                                  <UserCheck className="mr-2 h-4 w-4" />
                                  Ativar
                                </>
                              )}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>

        {/* User creation dialog */}
        <CreateUserDialog 
          isOpen={isCreateDialogOpen} 
          onOpenChange={setIsCreateDialogOpen}
          onUserCreated={handleUserCreated}
        />

        {/* Substitution dialog */}
        <Dialog open={isSubDialogOpen} onOpenChange={setIsSubDialogOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Substituir Usuário</DialogTitle>
            </DialogHeader>
            <SubstitutionForm 
              initialUserId={subInitialUserId}
              onSuccess={() => {
                setIsSubDialogOpen(false);
                window.location.reload();
              }}
            />
          </DialogContent>
        </Dialog>

        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir usuário</AlertDialogTitle>
              {!depsSummary ? (
                <AlertDialogDescription>
                  Tem certeza que deseja excluir {userToDelete?.username || userToDelete?.email}? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              ) : (
                <div className="space-y-3">
                  <AlertDialogDescription>
                    Este usuário possui dependências. Selecione para quem transferir as responsabilidades antes da exclusão definitiva.
                  </AlertDialogDescription>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Criado por: <b>{depsSummary.created_by || 0}</b></div>
                    <div>Identificação: <b>{depsSummary.identification || 0}</b></div>
                    <div>Ação imediata: <b>{depsSummary.immediate || 0}</b></div>
                    <div>Análise de causa: <b>{depsSummary.cause || 0}</b></div>
                    <div>Ação corretiva: <b>{depsSummary.corrective || 0}</b></div>
                    <div>Avaliação de eficácia: <b>{depsSummary.effectiveness || 0}</b></div>
                    <div>Seguidores: <b>{depsSummary.followers || 0}</b></div>
                  </div>
                  <div className="space-y-3">
                    {depsSummary.created_by ? (
                      <div className="space-y-1">
                        <label className="text-sm">Transferir “Criado por”</label>
                        <Select onValueChange={setTransferCreatedId}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.id !== userToDelete?.id).map(u => (
                              <SelectItem key={`cr-${u.id}`} value={u.id}>{u.username || u.email}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}
                    {depsSummary.identification ? (
                      <div className="space-y-1">
                        <label className="text-sm">Transferir “Identificação”</label>
                        <Select onValueChange={setTransferIdentId}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.id !== userToDelete?.id).map(u => (
                              <SelectItem key={`id-${u.id}`} value={u.id}>{u.username || u.email}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}
                    {depsSummary.immediate ? (
                      <div className="space-y-1">
                        <label className="text-sm">Transferir “Ação imediata”</label>
                        <Select onValueChange={setTransferImmediateId}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.id !== userToDelete?.id).map(u => (
                              <SelectItem key={`im-${u.id}`} value={u.id}>{u.username || u.email}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}
                    {depsSummary.cause ? (
                      <div className="space-y-1">
                        <label className="text-sm">Transferir “Análise de causa”</label>
                        <Select onValueChange={setTransferCauseId}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.id !== userToDelete?.id).map(u => (
                              <SelectItem key={`ca-${u.id}`} value={u.id}>{u.username || u.email}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}
                    {depsSummary.corrective ? (
                      <div className="space-y-1">
                        <label className="text-sm">Transferir “Ação corretiva”</label>
                        <Select onValueChange={setTransferCorrectiveId}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.id !== userToDelete?.id).map(u => (
                              <SelectItem key={`co-${u.id}`} value={u.id}>{u.username || u.email}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}
                    {depsSummary.effectiveness ? (
                      <div className="space-y-1">
                        <label className="text-sm">Transferir “Eficácia”</label>
                        <Select onValueChange={setTransferEffectivenessId}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {users.filter(u => u.id !== userToDelete?.id).map(u => (
                              <SelectItem key={`ef-${u.id}`} value={u.id}>{u.username || u.email}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}
                    {depsSummary.followers ? (
                      <div className="space-y-1">
                        <label className="text-sm">Transferir “Seguidores” (múltiplos)</label>
                        <MultiSelect
                          options={users.filter(u => u.id !== userToDelete?.id).map(u => ({ id: u.id, username: u.username || u.email }))}
                          value={transferFollowersIds}
                          onChange={setTransferFollowersIds}
                          placeholder="Selecione um ou mais usuários"
                          className="w-full"
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => { setIsDeleteDialogOpen(false); setUserToDelete(null); }}>Cancelar</AlertDialogCancel>
              <Button
                variant="destructive"
                onClick={handleDeleteUser}
                disabled={deleteBusy || (
                  !!depsSummary && (
                    (depsSummary.created_by && !transferCreatedId) ||
                    (depsSummary.identification && !transferIdentId) ||
                    (depsSummary.immediate && !transferImmediateId) ||
                    (depsSummary.cause && !transferCauseId) ||
                    (depsSummary.corrective && !transferCorrectiveId) ||
                    (depsSummary.effectiveness && !transferEffectivenessId) ||
                    (depsSummary.followers && transferFollowersIds.length === 0)
                  )
                )}
              >
                {deleteBusy ? 'Excluindo...' : 'Excluir'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        
        {/* Upgrade modal */}
        <UpgradeModal
          isOpen={isUpgradeModalOpen}
          onOpenChange={setIsUpgradeModalOpen}
          currentPlan={limits.planName}
          usedUsers={limits.usedUsers}
          userLimit={limits.userLimit || 0}
        />
      </Card>
    </div>
  );
}
