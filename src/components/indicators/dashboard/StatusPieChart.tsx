
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Indicator } from "@/types/indicator";

interface StatusPieChartProps {
  metrics: Indicator[];
  selectedStandardLabel: string;
}

export const StatusPieChart = ({ metrics, selectedStandardLabel }: StatusPieChartProps) => {
  const statusData = [
    { name: "Conforme", value: metrics.filter(m => m.status === "conforme").length },
    { name: "Alerta", value: metrics.filter(m => m.status === "alerta").length },
    { name: "Não Conforme", value: metrics.filter(m => m.status === "nao_conforme").length },
  ];

  const COLORS = ["#10b981", "#f59e0b", "#ef4444"];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status dos Indicadores</CardTitle>
        <CardDescription>
          Distribuição por status ({selectedStandardLabel})
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div className="h-[200px] w-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center space-x-4 mt-4">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#10b981] mr-2"></div>
            <span className="text-sm">Conforme</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#f59e0b] mr-2"></div>
            <span className="text-sm">Alerta</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#ef4444] mr-2"></div>
            <span className="text-sm">Não Conforme</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
