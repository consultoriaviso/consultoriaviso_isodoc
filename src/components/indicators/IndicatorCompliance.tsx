
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

export const IndicatorCompliance = () => {
  // Dados mockados para o exemplo
  const data = [
    { 
      processo: "Gestão da Qualidade", 
      conformidade: 92, 
      meta: 90 
    },
    { 
      processo: "Produção", 
      conformidade: 88, 
      meta: 95 
    },
    { 
      processo: "Compras", 
      conformidade: 96, 
      meta: 90 
    },
    { 
      processo: "Vendas", 
      conformidade: 85, 
      meta: 90 
    },
    { 
      processo: "Logística", 
      conformidade: 78, 
      meta: 85 
    },
    { 
      processo: "RH", 
      conformidade: 94, 
      meta: 90 
    },
  ];

  const chartConfig = {
    conformidade: {
      label: "Conformidade",
      color: "#10b981",
    },
    meta: {
      label: "Meta",
      theme: {
        light: "#ef4444",
        dark: "#f87171",
      },
    },
    linha: {
      label: "Linha Meta",
      theme: {
        light: "#f97316",
        dark: "#fb923c",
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
            bottom: 30,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="processo" 
            angle={-45} 
            textAnchor="end" 
            height={70}
            interval={0}
          />
          <YAxis domain={[0, 100]} />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend />
          <Bar 
            dataKey="conformidade" 
            fill="var(--color-conformidade, #10b981)" 
            radius={[4, 4, 0, 0]} 
            barSize={30}
          />
          {data.map((item, index) => (
            <ReferenceLine 
              key={`meta-${index}`}
              x={item.processo}
              y={item.meta}
              stroke="var(--color-meta, #ef4444)"
              strokeWidth={2}
              strokeDasharray="3 3"
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};
