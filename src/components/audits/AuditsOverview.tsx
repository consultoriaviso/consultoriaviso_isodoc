
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { AuditsTable } from "@/components/audits/AuditsTable";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Audit, AuditStatus, AuditType } from "@/types/audit";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export function AuditsOverview() {
  const { session } = useAuth();
  const [audits, setAudits] = useState<Audit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAudits = async () => {
      if (!session?.client_id) {
        setIsLoading(false);
        return;
      }

      try {
        const { data: auditsData, error: auditsError } = await supabase
          .from('audits')
          .select('*')
          .eq('client_id', session.client_id)
          .order('created_at', { ascending: false });

        if (auditsError) throw auditsError;

        // Transform to Audit type
        const transformedAudits: Audit[] = auditsData.map(audit => ({
          id: audit.id,
          name: audit.audit_number || `AUD-${audit.id.slice(0, 8)}`,
          startDate: audit.planned_date || new Date().toISOString(),
          status: audit.status as AuditStatus || 'scheduled',
          type: audit.audit_type as AuditType || 'internal',
          auditorIds: audit.audit_team || []
        }));

        setAudits(transformedAudits);
      } catch (error) {
        console.error('Error fetching audits:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAudits();
  }, [session?.client_id]);

  // Calculate real statistics from fetched data
  const pendingAudits = audits.filter(a => a.status === 'scheduled').length;
  const inProgressAudits = audits.filter(a => a.status === 'in-progress').length;
  const completedAudits = audits.filter(a => a.status === 'completed').length;

  // Generate chart data from real audits
  const statusData = [
    { name: "A vencer", value: pendingAudits, color: "#3b82f6" },
    { name: "Em andamento", value: inProgressAudits, color: "#f97316" },
    { name: "Concluída", value: completedAudits, color: "#22c55e" },
    { name: "Cancelada", value: audits.filter(a => a.status === 'cancelled').length, color: "#ef4444" },
  ];

  // Generate monthly data from real audits
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthName = format(date, 'MMM', { locale: ptBR });
    const monthAudits = audits.filter(audit => {
      const auditDate = new Date(audit.startDate);
      return auditDate.getMonth() === date.getMonth() && auditDate.getFullYear() === date.getFullYear();
    }).length;
    return { name: monthName, audits: monthAudits };
  }).reverse();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <AlertCircle className="mr-2 h-5 w-5 text-amber-500" />
              Auditorias Pendentes
            </CardTitle>
            <CardDescription>Auditorias a vencer nos próximos 30 dias</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingAudits}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Clock className="mr-2 h-5 w-5 text-blue-500" />
              Em Andamento
            </CardTitle>
            <CardDescription>Auditorias em execução atualmente</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{inProgressAudits}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <CheckCircle2 className="mr-2 h-5 w-5 text-green-500" />
              Concluídas
            </CardTitle>
            <CardDescription>Auditorias finalizadas nos últimos 90 dias</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{completedAudits}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Status das Auditorias</CardTitle>
            <CardDescription>Distribuição por situação atual</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Auditorias por Período</CardTitle>
            <CardDescription>Quantidade planejada por mês</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis width={30} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="audits" fill="#3b82f6" name="Auditorias" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listagem de Auditorias</CardTitle>
          <CardDescription>
            Todas as auditorias agendadas e concluídas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AuditsTable audits={audits} />
        </CardContent>
      </Card>
    </div>
  );
}
