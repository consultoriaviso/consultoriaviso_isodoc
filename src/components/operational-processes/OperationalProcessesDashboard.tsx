
import { ProcessStatsCards } from "./ProcessStatsCards";
import { ProcessCharts } from "./ProcessCharts";
import { useOperationalProcesses } from "@/hooks/useOperationalProcesses";

export function OperationalProcessesDashboard() {
  const { processes, executions, getStats } = useOperationalProcesses();

  // Ensure processes have the required properties for the dashboard
  const dashboardProcesses = processes.map(process => ({
    ...process,
    name: process.name || process.title || "Processo sem nome"
  }));

  const stats = getStats();
  
  // Calculate additional stats required by ProcessStatsCards
  const delayedExecutions = executions.filter(e => e.status === "delayed").length;
  const completedExecutions = executions.filter(e => e.status === "completed");
  const avgExecutionTime = completedExecutions.length > 0 
    ? Math.round(completedExecutions.reduce((acc, exec) => {
        if (exec.started_at && exec.completed_at) {
          const start = new Date(exec.started_at);
          const end = new Date(exec.completed_at);
          const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          return acc + hours;
        }
        return acc;
      }, 0) / completedExecutions.length)
    : 0;

  const enhancedStats = {
    ...stats,
    delayedExecutions,
    avgExecutionTime
  };

  // Prepare data for charts
  const statusData = [
    { name: "Ativo", value: processes.filter(p => p.status === "active").length },
    { name: "Rascunho", value: processes.filter(p => p.status === "draft").length },
    { name: "Arquivado", value: processes.filter(p => p.status === "archived").length }
  ];

  const executionTrendData = [
    { name: "Jan", "Planejada": 12, "Em Andamento": 8, "Concluída": 15, "Atrasada": 2 },
    { name: "Fev", "Planejada": 10, "Em Andamento": 12, "Concluída": 18, "Atrasada": 1 },
    { name: "Mar", "Planejada": 15, "Em Andamento": 9, "Concluída": 22, "Atrasada": 3 },
    { name: "Abr", "Planejada": 8, "Em Andamento": 14, "Concluída": 19, "Atrasada": 2 },
    { name: "Mai", "Planejada": 11, "Em Andamento": 10, "Concluída": 25, "Atrasada": 1 },
    { name: "Jun", "Planejada": 13, "Em Andamento": 7, "Concluída": 20, "Atrasada": 4 }
  ];

  const deviationData = dashboardProcesses
    .map(process => ({
      name: process.name,
      deviations: executions.filter(e => 
        e.process_id === process.id && (e.status === "delayed" || e.status === "failed")
      ).length
    }))
    .filter(item => item.deviations > 0)
    .sort((a, b) => b.deviations - a.deviations)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <ProcessStatsCards stats={enhancedStats} />
      <ProcessCharts 
        statusData={statusData}
        executionTrendData={executionTrendData}
        deviationData={deviationData}
      />
    </div>
  );
}
