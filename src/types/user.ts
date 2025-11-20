
import { UserRole } from "./auth";

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  bio?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
  user_id: string;
}

export interface User {
  id: string;
  username: string;
  name?: string;
  email: string;
  role: UserRole;
  active: boolean;
  created_at?: string;
}

export interface ProfileWithEmail {
  id: string;
  name: string;
  email: string;
  role?: UserRole;
  active?: boolean;
  created_at?: string;
  updated_at?: string;
  username?: string; // Adicionado para compatibilidade
}

export interface UserSubstitution {
  id: string;
  email: string;
  previous_user_id: string;
  new_user_id: string;
  substituted_at: string;
  previous_username?: string;
  new_username?: string;
}

export interface UserWithFullDetails extends User {
  // Add any additional fields needed for UserDetails component
}
