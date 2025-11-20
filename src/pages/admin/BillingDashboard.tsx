
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Download, Calendar } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const revenueData: Array<{ month: string; revenue: number; subscriptions: number }> = [];
const planDistribution: Array<{ name: string; value: number; color: string }> = [];
const churnData: Array<{ month: string; rate: number }> = [];

export default function BillingDashboard() {
  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="mb-4">
          <Button variant="link" onClick={() => window.location.assign('/dashboard')} className="px-0">
            ◀ Voltar ao Painel de Controle
          </Button>
        </div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Faturamento</h1>
            <p className="text-muted-foreground">
              Análise financeira e visão geral das receitas
            </p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline">
              <Calendar className="mr-2 h-4 w-4" />
              Filtrar por Data
            </Button>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Exportar Relatório
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Receita Total (2023)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ 0,00</div>
              <p className="text-xs text-muted-foreground mt-1">Sem dados</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                MRR (Receita Mensal Recorrente)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ 0,00</div>
              <p className="text-xs text-muted-foreground mt-1">Sem dados</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Assinaturas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground mt-1">Sem dados</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Taxa de Churn
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0%</div>
              <p className="text-xs text-muted-foreground mt-1">Sem dados</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="revenue">
          <TabsList className="mb-4">
            <TabsTrigger value="revenue">Receita</TabsTrigger>
            <TabsTrigger value="subscriptions">Assinaturas</TabsTrigger>
            <TabsTrigger value="metrics">Métricas</TabsTrigger>
          </TabsList>
          <TabsContent value="revenue">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Faturamento Mensal</CardTitle>
                  <CardDescription>Receita mensal nos últimos 6 meses</CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      {revenueData.length ? (
                        <BarChart data={revenueData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip
                            formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "Receita"]}
                          />
                          <Legend />
                          <Bar dataKey="revenue" fill="#8884d8" name="Receita" />
                        </BarChart>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">Sem dados de receita</div>
                      )}
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribuição por Planos</CardTitle>
                  <CardDescription>Distribuição de assinaturas por plano</CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      {planDistribution.length ? (
                        <PieChart>
                          <Pie
                            data={planDistribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {planDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value: number, name: string) => [`${value} assinaturas`, name]} 
                          />
                          <Legend />
                        </PieChart>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">Sem dados de planos</div>
                      )}
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="subscriptions">
            <Card>
              <CardHeader>
                <CardTitle>Crescimento de Assinaturas</CardTitle>
                <CardDescription>Número de assinaturas por mês</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    {revenueData.length ? (
                      <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="subscriptions"
                          stroke="#82ca9d"
                          name="Assinaturas"
                        />
                      </LineChart>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">Sem dados de assinaturas</div>
                    )}
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="metrics">
            <Card>
              <CardHeader>
                <CardTitle>Taxa de Churn</CardTitle>
                <CardDescription>
                  Percentual de cancelamentos por mês
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    {churnData.length ? (
                      <LineChart data={churnData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value: number) => [`${value}%`, "Taxa de Churn"]} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="rate"
                          stroke="#ff8042"
                          name="Taxa de Churn"
                        />
                      </LineChart>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">Sem dados de churn</div>
                    )}
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
