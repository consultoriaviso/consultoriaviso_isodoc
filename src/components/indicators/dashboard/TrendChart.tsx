
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface TrendChartProps {
  data: Array<{
    month: string;
    iso9001: number;
    iso14001: number;
    iso45001: number;
  }>;
}

export const TrendChart = ({ data }: TrendChartProps) => {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Tendência dos Indicadores por Norma</CardTitle>
        <CardDescription>
          Evolução dos indicadores nos últimos 6 meses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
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
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="iso9001"
                stroke="#2563eb"
                activeDot={{ r: 8 }}
                name="ISO 9001"
              />
              <Line
                type="monotone"
                dataKey="iso14001"
                stroke="#10b981"
                name="ISO 14001"
              />
              <Line
                type="monotone"
                dataKey="iso45001"
                stroke="#f59e0b"
                name="ISO 45001"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
