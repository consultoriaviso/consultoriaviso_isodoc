
import { useState } from "react";
import { User } from "@/types/auth";
import { useNavigate } from "react-router-dom";
import { UsersTable } from "./UsersTable";
import { UserDialogs } from "./UserDialogs";
import { EmptyState } from "./EmptyState";
import { ErrorAlert } from "./ErrorAlert";

interface UsersManagementProps {
  users: User[];
  activeUsers: User[];
  onToggleUserStatus: (userId: string, currentStatus: boolean) => Promise<void>;
}

export function UsersManagement({ 
  users, 
  activeUsers, 
  onToggleUserStatus 
}: UsersManagementProps) {
  console.log("🔍 UsersManagement renderizado com:", { 
    users: users?.length || 0, 
    activeUsers: activeUsers?.length || 0 
  });
  
  const navigate = useNavigate();
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [isSubstitutionDialogOpen, setIsSubstitutionDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  const openSubstitutionDialog = (userId: string) => {
    console.log("🔍 Abrindo diálogo de substituição para usuário:", userId);
    setSelectedUserId(userId);
    setIsSubstitutionDialogOpen(true);
  };

  const closeSubstitutionDialog = () => {
    setIsSubstitutionDialogOpen(false);
    setSelectedUserId(null);
  };

  const openDetailsDialog = (userId: string) => {
    console.log("🔍 Abrindo diálogo de detalhes para usuário:", userId);
    setSelectedUserId(userId);
    setIsDetailsDialogOpen(true);
  };

  const closeDetailsDialog = () => {
    setIsDetailsDialogOpen(false);
    setSelectedUserId(null);
  };

  const toggleRowSelection = (userId: string) => {
    setRowSelection(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const handleNavigateToPermissions = (userId: string) => {
    console.log("🔍 Navegando para permissões do usuário:", userId);
    navigate(`/users/permissions/${userId}`);
  };

  const handleSelectAll = (checked: boolean | "indeterminate") => {
    const newSelection: Record<string, boolean> = {};
    if (checked === true) {
      users.forEach(user => {
        newSelection[user.id] = true;
      });
    }
    setRowSelection(newSelection);
  };

  // Renderização segura com verificações adicionais
  if (!Array.isArray(users)) {
    console.error("❌ UsersManagement: 'users' não é um array:", users);
    return (
      <ErrorAlert message="Os dados de usuários não estão no formato esperado." />
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gerenciar Usuários</h1>
        <div>
          {/* View options can be added here if needed */}
        </div>
      </div>
      
      {!users || users.length === 0 ? (
        <EmptyState />
      ) : (
        <UsersTable 
          users={users}
          rowSelection={rowSelection}
          onToggleRowSelection={toggleRowSelection}
          onToggleUserStatus={onToggleUserStatus}
          onSubstituteUser={openSubstitutionDialog}
          onManagePermissions={handleNavigateToPermissions}
          onViewDetails={openDetailsDialog}
          onSelectAll={handleSelectAll}
        />
      )}

      <UserDialogs 
        isSubstitutionDialogOpen={isSubstitutionDialogOpen}
        isDetailsDialogOpen={isDetailsDialogOpen}
        selectedUserId={selectedUserId}
        onSubstitutionDialogClose={closeSubstitutionDialog}
        onDetailsDialogClose={closeDetailsDialog}
        setIsSubstitutionDialogOpen={setIsSubstitutionDialogOpen}
        setIsDetailsDialogOpen={setIsDetailsDialogOpen}
      />
    </div>
  );
}
