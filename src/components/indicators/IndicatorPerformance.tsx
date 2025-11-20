
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

export const IndicatorPerformance = () => {
  // Dados mockados para o exemplo
  const data = [
    {
      month: "Jan",
      "Taxa de Conformidade": 85,
      "NCs Resolvidas": 90,
      "Documentos Atualizados": 95,
      meta: 90,
    },
    {
      month: "Fev",
      "Taxa de Conformidade": 88,
      "NCs Resolvidas": 92,
      "Documentos Atualizados": 96,
      meta: 90,
    },
    {
      month: "Mar",
      "Taxa de Conformidade": 82,
      "NCs Resolvidas": 91,
      "Documentos Atualizados": 94,
      meta: 90,
    },
    {
      month: "Abr",
      "Taxa de Conformidade": 86,
      "NCs Resolvidas": 89,
      "Documentos Atualizados": 97,
      meta: 90,
    },
    {
      month: "Mai",
      "Taxa de Conformidade": 84,
      "NCs Resolvidas": 95,
      "Documentos Atualizados": 98,
      meta: 90,
    },
    {
      month: "Jun",
      "Taxa de Conformidade": 90,
      "NCs Resolvidas": 93,
      "Documentos Atualizados": 96,
      meta: 90,
    },
  ];

  const chartConfig = {
    "Taxa de Conformidade": {
      label: "Taxa de Conformidade",
      theme: {
        light: "#8b5cf6",
        dark: "#a78bfa",
      },
    },
    "NCs Resolvidas": {
      label: "NCs Resolvidas",
      theme: {
        light: "#10b981",
        dark: "#34d399",
      },
    },
    "Documentos Atualizados": {
      label: "Documentos Atualizados",
      theme: {
        light: "#f59e0b",
        dark: "#fbbf24",
      },
    },
    meta: {
      label: "Meta",
      theme: {
        light: "#ef4444",
        dark: "#f87171",
      },
    },
  };

  return (
    <ChartContainer config={chartConfig}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis domain={[70, 100]} />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend />
          <ReferenceLine y={90} stroke="var(--color-meta, #ef4444)" strokeDasharray="3 3" label="Meta" />
          <Line
            type="monotone"
            dataKey="Taxa de Conformidade"
            stroke="var(--color-Taxa de Conformidade, #8b5cf6)"
            strokeWidth={2}
            activeDot={{ r: 8 }}
          />
          <Line 
            type="monotone" 
            dataKey="NCs Resolvidas" 
            stroke="var(--color-NCs Resolvidas, #10b981)" 
            strokeWidth={2}
          />
          <Line 
            type="monotone" 
            dataKey="Documentos Atualizados" 
            stroke="var(--color-Documentos Atualizados, #f59e0b)" 
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};
