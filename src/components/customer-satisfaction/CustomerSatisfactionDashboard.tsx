
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Plus, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ClientDialog } from "./ClientDialog";
import { SurveyWizard } from "./SurveyWizard";
import { SurveysList } from "./SurveysList";

const COLORS = ['#4CAF50', '#2196F3', '#FFC107', '#F44336'];

const mockData = {
  stats: {
    totalSurveys: 65,
    responseRate: 78,
    poorResponses: 12,
    avgScore: 3.2
  },
  ratingDistribution: [
    { name: 'Ótimo', value: 42 },
    { name: 'Bom', value: 24 },
    { name: 'Regular', value: 18 },
    { name: 'Ruim', value: 12 }
  ],
  responseTrend: [
    { month: 'Jan', responses: 10 },
    { month: 'Fev', responses: 12 },
    { month: 'Mar', responses: 18 },
    { month: 'Abr', responses: 14 },
    { month: 'Mai', responses: 20 },
    { month: 'Jun', responses: 19 }
  ],
  itemPerformance: [
    { name: 'Atendimento', excellent: 22, good: 12, fair: 8, poor: 3 },
    { name: 'Qualidade', excellent: 18, good: 15, fair: 9, poor: 4 },
    { name: 'Prazo', excellent: 10, good: 15, fair: 12, poor: 9 },
    { name: 'Preço', excellent: 12, good: 16, fair: 14, poor: 5 }
  ]
};

export function CustomerSatisfactionDashboard() {
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [surveyWizardOpen, setSurveyWizardOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Pesquisa de Satisfação</h1>
          <p className="text-muted-foreground">
            Acompanhe e gerencie as pesquisas de satisfação dos clientes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setClientDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Cliente
          </Button>
          <Button onClick={() => setSurveyWizardOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Pesquisa
          </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar por cliente ou responsável..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Pesquisas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockData.stats.totalSurveys}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Resposta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockData.stats.responseRate}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avaliações Negativas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockData.stats.poorResponses}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nota Média</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockData.stats.avgScore.toFixed(1)}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Pesquisas</TabsTrigger>
          <TabsTrigger value="charts">Gráficos e Relatórios</TabsTrigger>
        </TabsList>
        
        <TabsContent value="list" className="space-y-4">
          <SurveysList searchTerm={searchTerm} />
        </TabsContent>
        
        <TabsContent value="charts" className="space-y-8">
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição das Avaliações</CardTitle>
                <CardDescription>Distribuição percentual das avaliações recebidas</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={mockData.ratingDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {mockData.ratingDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Tendência de Respostas</CardTitle>
                <CardDescription>Evolução da quantidade de respostas</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockData.responseTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="responses" stroke="#2196F3" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Desempenho por Item de Avaliação</CardTitle>
                <CardDescription>Comparativo das avaliações por item</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockData.itemPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="excellent" name="Ótimo" stackId="a" fill="#4CAF50" />
                    <Bar dataKey="good" name="Bom" stackId="a" fill="#2196F3" />
                    <Bar dataKey="fair" name="Regular" stackId="a" fill="#FFC107" />
                    <Bar dataKey="poor" name="Ruim" stackId="a" fill="#F44336" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <ClientDialog
        open={clientDialogOpen}
        onOpenChange={setClientDialogOpen}
      />

      <SurveyWizard
        open={surveyWizardOpen}
        onOpenChange={setSurveyWizardOpen}
      />
    </div>
  );
}
