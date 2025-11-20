
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart";
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Cell,
  Legend
} from "recharts";

const COLORS = {
  competent: "#10B981", // emerald-500
  partial: "#F59E0B", // amber-500
  notCompetent: "#EF4444", // red-500
  pending: "#3B82F6", // blue-500
  inProgress: "#8B5CF6", // violet-500
  completed: "#10B981", // emerald-500
};

export function CompetenceCharts() {
  const [chartView, setChartView] = useState<"competence" | "training">("competence");

  const { data: employeesData, isLoading: isLoadingEmployees } = useQuery({
    queryKey: ["competence-chart-data"],
    queryFn: async () => {
      const { data: employees, error } = await supabase
        .from("employees")
        .select("competence_status");

      if (error) throw error;

      // Group by competence status
      const competentCount = employees.filter(e => e.competence_status === "Competent").length;
      const partialCount = employees.filter(e => e.competence_status === "Partial").length;
      const notCompetentCount = employees.filter(e => e.competence_status === "NotCompetent").length;

      return [
        { name: "Competente", value: competentCount, color: COLORS.competent },
        { name: "Parcial", value: partialCount, color: COLORS.partial },
        { name: "Não Competente", value: notCompetentCount, color: COLORS.notCompetent }
      ];
    }
  });

  const { data: trainingData, isLoading: isLoadingTraining } = useQuery({
    queryKey: ["training-chart-data"],
    queryFn: async () => {
      const { data: trainings, error } = await supabase
        .from("training_plans")
        .select("status, origin");

      if (error) throw error;

      // Group by status
      const statusData = [
        { name: "Pendente", value: trainings.filter(t => t.status === "Pending").length, color: COLORS.pending },
        { name: "Em Andamento", value: trainings.filter(t => t.status === "InProgress").length, color: COLORS.inProgress },
        { name: "Concluído", value: trainings.filter(t => t.status === "Completed").length, color: COLORS.completed }
      ];

      // Group by origin
      const originCounts: Record<string, number> = {};
      trainings.forEach(training => {
        const origin = translateOrigin(training.origin);
        originCounts[origin] = (originCounts[origin] || 0) + 1;
      });

      const originData = Object.entries(originCounts).map(([name, value], index) => ({
        name,
        value,
      }));

      return { statusData, originData };
    }
  });

  const translateOrigin = (origin: string) => {
    switch (origin) {
      case "NonConformity": return "Não Conformidade";
      case "Audit": return "Auditoria";
      case "Risks": return "Riscos";
      case "Indicators": return "Indicadores";
      case "Calibration": return "Calibração";
      case "NewProfile": return "Novo Perfil";
      case "Other": return "Outro";
      default: return origin;
    }
  };

  return (
    <Card>
      <CardHeader className="px-6 py-4">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">Análise de Competências</CardTitle>
          <Tabs value={chartView} onValueChange={(value: any) => setChartView(value)} className="w-auto">
            <TabsList className="grid grid-cols-2 w-[300px]">
              <TabsTrigger value="competence">Status de Competências</TabsTrigger>
              <TabsTrigger value="training">Treinamentos</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        {chartView === "competence" ? (
          <div className="h-[300px]">
            {isLoadingEmployees ? (
              <div className="h-full flex items-center justify-center">
                <p>Carregando...</p>
              </div>
            ) : (
              <ChartContainer
                config={{
                  competent: { color: COLORS.competent },
                  partial: { color: COLORS.partial },
                  notCompetent: { color: COLORS.notCompetent },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={employeesData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {employeesData?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <ChartTooltipContent>
                              <div className="flex flex-col gap-2">
                                {payload.map((entry, index) => (
                                  <div key={index} className="flex items-center gap-2">
                                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.payload.color }} />
                                    <span className="font-medium">{entry.name}: </span>
                                    <span>{entry.value}</span>
                                  </div>
                                ))}
                              </div>
                            </ChartTooltipContent>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[300px]">
            <div>
              <h3 className="text-sm font-medium mb-2 text-center">Status dos Treinamentos</h3>
              {isLoadingTraining ? (
                <div className="h-full flex items-center justify-center">
                  <p>Carregando...</p>
                </div>
              ) : (
                <ChartContainer
                  config={{
                    pending: { color: COLORS.pending },
                    inProgress: { color: COLORS.inProgress },
                    completed: { color: COLORS.completed },
                  }}
                >
                  <ResponsiveContainer width="100%" height={230}>
                    <PieChart>
                      <Pie
                        data={trainingData?.statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {trainingData?.statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <ChartTooltipContent>
                                <div className="flex flex-col gap-2">
                                  {payload.map((entry, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.payload.color }} />
                                      <span className="font-medium">{entry.name}: </span>
                                      <span>{entry.value}</span>
                                    </div>
                                  ))}
                                </div>
                              </ChartTooltipContent>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium mb-2 text-center">Origem dos Treinamentos</h3>
              {isLoadingTraining ? (
                <div className="h-full flex items-center justify-center">
                  <p>Carregando...</p>
                </div>
              ) : (
                <ChartContainer config={{}}>
                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={trainingData?.originData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
