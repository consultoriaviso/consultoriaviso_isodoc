
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";

interface UserActionsDropdownProps {
  userId: string;
  onSubstitute: (userId: string) => void;
  onManagePermissions: (userId: string) => void;
  onViewDetails: (userId: string) => void;
}

export function UserActionsDropdown({
  userId,
  onSubstitute,
  onManagePermissions,
  onViewDetails
}: UserActionsDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Abrir menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Ações</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onSubstitute(userId)}>
          Substituir Usuário
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onManagePermissions(userId)}>
          Gerenciar Permissões
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onViewDetails(userId)}>
          Ver detalhes
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
