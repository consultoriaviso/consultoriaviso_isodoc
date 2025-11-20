
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ChartContainer, ChartTooltipContent, ChartLegendContent } from "@/components/ui/chart";
import { ISOStandard } from "@/types/multi-standard";

interface DashboardChartsProps {
  chartData: Array<{ name: string; riscos: number; oportunidades: number }>;
  priorityData: Array<{ name: string; riscos: number; oportunidades: number }>;
  distributionData: Array<{ name: string; value: number; color: string }>;
  standardData: Array<{ name: string; riscos: number; oportunidades: number; total: number }>;
  standardFilter: string;
}

const COLORS = {
  risks: "#ef4444",
  opportunities: "#3b82f6",
  resolved: "#10b981",
  inProgress: "#f59e0b",
  open: "#6366f1",
  iso_9001: "#3b82f6",
  iso_14001: "#10b981",
  iso_45001: "#f59e0b",
};

const standardLabels = {
  ISO_9001: "ISO 9001",
  ISO_14001: "ISO 14001", 
  ISO_45001: "ISO 45001",
};

export function DashboardCharts({ 
  chartData, 
  priorityData, 
  distributionData, 
  standardData,
  standardFilter 
}: DashboardChartsProps) {
  return (
    <Card className="col-span-4 border rounded-xl shadow-sm">
      <CardHeader>
        <CardTitle>Análise de Riscos e Oportunidades Multi-Normas</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="standards">
          <TabsList className="mb-4">
            <TabsTrigger value="standards">Por Norma</TabsTrigger>
            <TabsTrigger value="status">Por Status</TabsTrigger>
            <TabsTrigger value="priority">Por Prioridade</TabsTrigger>
            <TabsTrigger value="distribution">Distribuição</TabsTrigger>
          </TabsList>
          
          <TabsContent value="standards">
            <div className="h-60 md:h-80">
              <ChartContainer
                config={{
                  riscos: { color: COLORS.risks },
                  oportunidades: { color: COLORS.opportunities },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={standardData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Legend content={<ChartLegendContent />} />
                    <Bar 
                      dataKey="riscos" 
                      name="Riscos" 
                      fill={COLORS.risks} 
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="oportunidades" 
                      name="Oportunidades" 
                      fill={COLORS.opportunities} 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="status">
            <div className="h-60 md:h-80">
              <ChartContainer
                config={{
                  riscos: { color: COLORS.risks },
                  oportunidades: { color: COLORS.opportunities },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Legend content={<ChartLegendContent />} />
                    <Bar 
                      dataKey="riscos" 
                      name="Riscos" 
                      fill={COLORS.risks} 
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="oportunidades" 
                      name="Oportunidades" 
                      fill={COLORS.opportunities} 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="priority">
            <div className="h-60 md:h-80">
              <ChartContainer
                config={{
                  riscos: { color: COLORS.risks },
                  oportunidades: { color: COLORS.opportunities },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priorityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Legend content={<ChartLegendContent />} />
                    <Bar 
                      dataKey="riscos" 
                      name="Riscos" 
                      fill={COLORS.risks} 
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="oportunidades" 
                      name="Oportunidades" 
                      fill={COLORS.opportunities} 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="distribution">
            <div className="h-60 md:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value} registros`, null]}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100 text-sm">
          <p className="font-medium text-blue-800">Análise Multi-Normas</p>
          <p className="text-blue-700 mt-1">
            Sistema adaptado para ISO 9001, 14001 e 45001. 
            {standardFilter !== 'all' 
              ? `Visualizando dados filtrados por ${standardLabels[standardFilter as ISOStandard]}.`
              : 'Visualizando dados integrados de todas as normas.'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
