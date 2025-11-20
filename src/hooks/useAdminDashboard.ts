import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AdminStats {
  totalClients: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  trialUsers: number;
}

interface RecentClient {
  id: string;
  name: string;
  plano: string;
  status: string;
  created_at: string;
}

export function useAdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalClients: 0,
    activeSubscriptions: 0,
    monthlyRevenue: 0,
    trialUsers: 0,
  });
  const [recentClients, setRecentClients] = useState<RecentClient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      // Use função de métricas robusta
      let totalClientsCount = 0, activeSubscriptionsCount = 0, monthlyRevenue = 0, trialUsersCount = 0
      try {
        // Usa a lista via função para contar clientes de forma consistente
        const listResp = await (supabase as any).functions.invoke('admin-clients-list', { body: {} })
        const rows = listResp?.data?.clients || []
        totalClientsCount = rows.length
      } catch (_) {}
      try {
        const resp = await (supabase as any).functions.invoke('admin-dashboard-metrics', { body: {} })
        const m = resp?.data || {}
        activeSubscriptionsCount = m.active_subscriptions || 0
        monthlyRevenue = m.payments ? Number(m.payments) : 0
        trialUsersCount = m.trials || 0
      } catch (_) {}

      // Buscar clientes recentes
      let recentClientsData: RecentClient[] = []
      try {
        const { data: rc } = await supabase
          .from('clients')
          .select('id, name, plano, status, created_at')
          .order('created_at', { ascending: false })
          .limit(5);
        recentClientsData = (rc || []) as any
      } catch (_) {
        recentClientsData = []
      }

      setStats({
        totalClients: totalClientsCount || 0,
        activeSubscriptions: activeSubscriptionsCount || 0,
        monthlyRevenue: monthlyRevenue,
        trialUsers: trialUsersCount || 0,
      });

      setRecentClients(recentClientsData || []);
    } catch (err: any) {
      console.error('Erro ao buscar dados do dashboard:', err);
      setError(err.message || 'Erro ao carregar dados do dashboard');
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return {
    stats,
    recentClients,
    isLoading,
    error,
    refetch: fetchDashboardData,
  };
}
