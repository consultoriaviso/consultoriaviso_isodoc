
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRole } from "@/types/auth";

export interface Profile {
  id: string;
  name: string;
  role: UserRole;
  active: boolean;
  created_at: string;
  updated_at: string;
  email?: string;
}

export function useProfile() {
  const { session } = useAuth();

  // Simplified profile creation from session data only
  const profile: Profile | null = session ? {
    id: session.user_id,
    name: session.username || session.email || "Usuário",
    role: session.role as UserRole,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    email: session.email
  } : null;

  // Always return immediately without database calls
  return { 
    profile, 
    isLoading: false 
  };
}
