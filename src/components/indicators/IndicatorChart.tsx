
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

export const IndicatorChart = () => {
  // Dados mockados para o exemplo
  const data = [
    { name: "Produção", conforme: 20, naoConforme: 5, meta: 25 },
    { name: "Qualidade", conforme: 15, naoConforme: 2, meta: 18 },
    { name: "Logística", conforme: 18, naoConforme: 8, meta: 30 },
    { name: "Manutenção", conforme: 12, naoConforme: 10, meta: 25 },
    { name: "Compras", conforme: 22, naoConforme: 3, meta: 28 },
  ];

  const chartConfig = {
    conforme: {
      label: "Conforme",
      theme: {
        light: "#10b981",
        dark: "#34d399",
      },
    },
    naoConforme: {
      label: "Não Conforme",
      theme: {
        light: "#ef4444",
        dark: "#f87171",
      },
    },
  };

  return (
    <ChartContainer config={chartConfig}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend />
          <Bar 
            dataKey="conforme" 
            stackId="a" 
            fill="var(--color-conforme, #10b981)" 
            radius={[4, 4, 0, 0]}
          />
          <Bar 
            dataKey="naoConforme" 
            stackId="a" 
            fill="var(--color-naoConforme, #ef4444)" 
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};
