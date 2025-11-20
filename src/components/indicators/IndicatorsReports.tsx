
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import { Download, FilePieChart } from "lucide-react";

export const IndicatorsReports = () => {
  const [selectedIndicator, setSelectedIndicator] = useState<string>("1");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("6months");
  
  // Mock indicators data
  const indicators = [
    { id: "1", name: "Taxa de Conformidade", unit: "percentage" },
    { id: "2", name: "NCs Resolvidas no Prazo", unit: "percentage" },
    { id: "3", name: "Documentos Atualizados", unit: "percentage" },
  ];
  
  // Mock data for charts
  const monthlyData = [
    { month: "Jan", value: 91, target: 95 },
    { month: "Fev", value: 93, target: 95 },
    { month: "Mar", value: 95, target: 95 },
    { month: "Abr", value: 94, target: 95 },
    { month: "Mai", value: 91, target: 95 },
    { month: "Jun", value: 85, target: 95 }
  ];
  
  const quarterlyData = [
    { quarter: "Q1", value: 92, target: 95 },
    { quarter: "Q2", value: 96, target: 95 },
    { quarter: "Q3", value: 93, target: 95 },
    { quarter: "Q4", value: 90, target: 95 }
  ];
  
  const selectedIndicatorData = indicators.find(i => i.id === selectedIndicator);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="indicator">Indicador</Label>
            <Select 
              value={selectedIndicator}
              onValueChange={setSelectedIndicator}
            >
              <SelectTrigger id="indicator">
                <SelectValue placeholder="Selecione um indicador" />
              </SelectTrigger>
              <SelectContent>
                {indicators.map(indicator => (
                  <SelectItem key={indicator.id} value={indicator.id}>
                    {indicator.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="period">Período</Label>
            <Select 
              value={selectedPeriod}
              onValueChange={setSelectedPeriod}
            >
              <SelectTrigger id="period">
                <SelectValue placeholder="Selecione um período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3months">Últimos 3 meses</SelectItem>
                <SelectItem value="6months">Últimos 6 meses</SelectItem>
                <SelectItem value="1year">Último ano</SelectItem>
                <SelectItem value="quarterly">Trimestral</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <Button variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Exportar Relatório
        </Button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FilePieChart className="h-5 w-5" />
              Evolução do Indicador
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={selectedPeriod === "quarterly" ? quarterlyData : monthlyData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey={selectedPeriod === "quarterly" ? "quarter" : "month"} 
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2563eb"
                  activeDot={{ r: 8 }}
                  name="Valor"
                />
                <Line 
                  type="monotone" 
                  dataKey="target" 
                  stroke="#dc2626" 
                  strokeDasharray="5 5"
                  name="Meta" 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FilePieChart className="h-5 w-5" />
              Comparativo com Meta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={selectedPeriod === "quarterly" ? quarterlyData : monthlyData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey={selectedPeriod === "quarterly" ? "quarter" : "month"} 
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar 
                  dataKey="value" 
                  fill="#2563eb" 
                  name="Valor" 
                />
                <Bar 
                  dataKey="target" 
                  fill="#dc2626" 
                  name="Meta" 
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Resumo de Desempenho</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 border rounded-md">
                <h4 className="text-sm font-medium text-muted-foreground">Valor Atual</h4>
                <p className="text-2xl font-bold">
                  85{selectedIndicatorData?.unit === "percentage" ? "%" : ""}
                </p>
              </div>
              
              <div className="p-4 border rounded-md">
                <h4 className="text-sm font-medium text-muted-foreground">Meta</h4>
                <p className="text-2xl font-bold">
                  95{selectedIndicatorData?.unit === "percentage" ? "%" : ""}
                </p>
              </div>
              
              <div className="p-4 border rounded-md">
                <h4 className="text-sm font-medium text-muted-foreground">Melhor Valor</h4>
                <p className="text-2xl font-bold text-green-600">
                  96{selectedIndicatorData?.unit === "percentage" ? "%" : ""}
                </p>
              </div>
              
              <div className="p-4 border rounded-md">
                <h4 className="text-sm font-medium text-muted-foreground">Tendência</h4>
                <p className="text-2xl font-bold text-amber-600">
                  ↘ Decrescente
                </p>
              </div>
            </div>
            
            <div className="p-4 border rounded-md">
              <h4 className="text-sm font-medium mb-2">Análise de Desempenho</h4>
              <p className="text-sm text-muted-foreground">
                O indicador apresentou queda nos últimos 2 meses, ficando abaixo da meta estabelecida.
                Recomenda-se uma análise das causas e a implementação de ações corretivas para reverter
                esta tendência de queda. Compare com o período anterior para identificar possíveis
                fatores sazonais.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
