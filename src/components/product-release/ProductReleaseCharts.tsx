
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { ProductRelease } from "@/types/product-release";

interface ChartsProps {
  releases: ProductRelease[];
}

export function ProductReleaseCharts({ releases }: ChartsProps) {
  // Status distribution data
  const statusCounts = releases.reduce((acc, release) => {
    acc[release.status] = (acc[release.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusData = Object.entries(statusCounts).map(([name, value]) => ({
    name: getStatusLabel(name),
    value
  }));

  // Compliance analysis data
  const complianceData = [
    { name: "Conforme", value: releases.filter(r => r.verificationResults.isCompliant === true).length },
    { name: "Não Conforme", value: releases.filter(r => r.verificationResults.isCompliant === false).length },
    { name: "Pendente", value: releases.filter(r => r.verificationResults.isCompliant === null).length }
  ];

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  function getStatusLabel(status: string): string {
    switch (status) {
      case "Draft": return "Rascunho";
      case "UnderVerification": return "Em Verificação";
      case "Approved": return "Aprovado";
      case "Rejected": return "Rejeitado";
      case "Released": return "Liberado";
      default: return status;
    }
  }

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Análise de Liberações</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-medium mb-2">Distribuição por Status</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} liberações`, ""]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div>
          <h3 className="text-sm font-medium mb-2">Análise de Conformidade</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={complianceData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => [`${value} liberações`, ""]} />
                <Legend />
                <Bar dataKey="value" fill="#8884d8" name="Liberações" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
