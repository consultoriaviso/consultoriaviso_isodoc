
import { User, UserRole } from "./auth";

export interface UserWithFullDetails extends User {
  updated_at?: string;
  status_history: StatusChange[];
}

export interface StatusChange {
  status: boolean;
  changed_at: string;
  changed_by: string;
}

export interface UserSubstitution {
  id: string;
  email: string;
  previous_user_id: string;
  new_user_id: string;
  previous_username: string;
  new_username: string;
  substituted_at: string;
}

export interface UsersTableProps {
  users: User[];
  activeUsers: User[];
  onToggleUserStatus: (userId: string, currentStatus: boolean) => Promise<void>;
  onAddSubstitution: () => void;
}
