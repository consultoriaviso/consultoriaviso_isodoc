
import { Card } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const documentsByMonth = [
  { month: "Jan", uploads: 12, reviews: 8 },
  { month: "Fev", uploads: 15, reviews: 10 },
  { month: "Mar", uploads: 8, reviews: 6 },
  { month: "Abr", uploads: 20, reviews: 15 },
  { month: "Mai", uploads: 16, reviews: 12 },
  { month: "Jun", uploads: 10, reviews: 8 },
];

export const DocumentsTrends = () => {
  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6">Tendências de Documentos</h2>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={documentsByMonth}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="uploads"
              fill="#2563eb"
              name="Documentos Registrados"
            />
            <Bar
              dataKey="reviews"
              fill="#22c55e"
              name="Documentos Revisados"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
