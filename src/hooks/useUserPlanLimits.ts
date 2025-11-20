
import { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
// import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";

interface UserPlanLimits {
  totalUsers: number;
  usedUsers: number;
  userLimit: number | null;
  canCreateUser: boolean;
  isNearLimit: boolean;
  planName: string;
  limitPercentage: number;
}

export const useUserPlanLimits = () => {
  const { session } = useAuth();
  const [limits, setLimits] = useState<UserPlanLimits>({
    totalUsers: 0,
    usedUsers: 0,
    userLimit: null,
    canCreateUser: true,
    isNearLimit: false,
    planName: "Enterprise",
    limitPercentage: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserLimits = async () => {
    try {
      setIsLoading(true);

      if (!isSupabaseConfigured()) {
        console.log("Supabase not configured");
        setLimits({
          totalUsers: 0,
          usedUsers: 0,
          userLimit: null,
          canCreateUser: false,
          isNearLimit: false,
          planName: "Not Connected",
          limitPercentage: 0,
        });
        return;
      }

      // Ler limite de usuários do cliente atual
      const clientId = session?.client_id;
      let currentPlan = { name: "Standard", userLimit: 0 };
      const { data: clientRow, error: clientErr } = await supabase
        .from('clients')
        .select('usuarios_liberados, plano')
        .eq('id', clientId)
        .maybeSingle();
      if (!clientErr && clientRow) {
        currentPlan = { name: clientRow.plano || 'Standard', userLimit: Number(clientRow.usuarios_liberados) || 0 };
      }

      // Fetch user count via edge function to bypass RLS safely
      const { data: fnData, error: fnError } = await (supabase as any).functions.invoke('admin-get-users', { body: { client_id: clientId } });
      if (fnError) {
        console.warn("admin-get-users failed, falling back to zero count:", fnError.message);
      }
      const usedUsers = Array.isArray(fnData?.users) ? fnData.users.length : 0;
      const userLimit = currentPlan.userLimit || 0;
      const canCreateUser = userLimit ? usedUsers < userLimit : true;
      const limitPercentage = userLimit ? (usedUsers / userLimit) * 100 : 0;
      const isNearLimit = limitPercentage >= 90;

      setLimits({
        totalUsers: usedUsers,
        usedUsers,
        userLimit,
        canCreateUser,
        isNearLimit,
        planName: currentPlan.name,
        limitPercentage,
      });
    } catch (error) {
      console.error("Error in fetchUserLimits:", error);
      setLimits({
        totalUsers: 0,
        usedUsers: 0,
        userLimit: null,
        canCreateUser: false,
        isNearLimit: false,
        planName: "Error",
        limitPercentage: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchUserLimits();
    } else {
      setIsLoading(false);
    }
  }, [session]);

  const refetch = () => {
    if (session) {
      fetchUserLimits();
    }
  };

  return { limits, isLoading, refetch };
};
