
import { User } from "@/types/auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserActionsDropdown } from "./UserActionsDropdown";

interface UsersTableProps {
  users: User[];
  rowSelection: Record<string, boolean>;
  onToggleRowSelection: (userId: string) => void;
  onToggleUserStatus: (userId: string, currentStatus: boolean) => Promise<void>;
  onSubstituteUser: (userId: string) => void;
  onManagePermissions: (userId: string) => void;
  onViewDetails: (userId: string) => void;
  onSelectAll: (checked: boolean | "indeterminate") => void;
}

export function UsersTable({
  users,
  rowSelection,
  onToggleRowSelection,
  onToggleUserStatus,
  onSubstituteUser,
  onManagePermissions,
  onViewDetails,
  onSelectAll
}: UsersTableProps) {
  return (
    <div className="rounded-md border mt-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox 
                checked={Object.keys(rowSelection).length > 0 && Object.keys(rowSelection).length === users.length} 
                onCheckedChange={onSelectAll}
                aria-label="Selecionar todos"
              />
            </TableHead>
            <TableHead>Usuário</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow
              key={user.id}
              data-state={rowSelection[user.id] ? "selected" : undefined}
            >
              <TableCell>
                <Checkbox
                  checked={!!rowSelection[user.id]}
                  onCheckedChange={() => onToggleRowSelection(user.id)}
                  aria-label="Selecionar linha"
                />
              </TableCell>
              <TableCell>{user.username}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">
                  {user.role}
                </Badge>
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onToggleUserStatus(user.id, user.active)}
                >
                  {user.active ? "Desativar" : "Ativar"}
                </Button>
              </TableCell>
              <TableCell>
                <UserActionsDropdown 
                  userId={user.id}
                  onSubstitute={onSubstituteUser}
                  onManagePermissions={onManagePermissions}
                  onViewDetails={onViewDetails}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
