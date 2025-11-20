import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line } from "recharts";
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, Users, FileText, Target, Leaf, Shield, Award } from "lucide-react";
import { ISOStandard } from "@/types/operational-processes";

interface MultiStandardDashboardProps {
  data: {
    overview: {
      totalProcesses: number;
      activeProcesses: number;
      draftProcesses: number;
      archivedProcesses: number;
    };
    byStandard: {
      [key in ISOStandard]: {
        processes: number;
        compliance: number;
        risks: number;
        improvements: number;
      };
    };
    performance: {
      monthlyTrend: Array<{ month: string; processes: number; compliance: number }>;
      riskDistribution: Array<{ level: string; count: number; color: string }>;
      executionRate: number;
      avgCompletionTime: number;
    };
    alerts: Array<{
      id: string;
      type: "warning" | "error" | "info";
      message: string;
      standard?: ISOStandard;
      processId?: string;
    }>;
  };
}

const standardConfig = {
  ISO_9001: {
    name: "ISO 9001",
    description: "Sistema de Gestão da Qualidade",
    color: "hsl(var(--primary))",
    icon: Award,
    bgClass: "bg-gradient-to-br from-blue-50 to-blue-100",
    borderClass: "border-blue-200"
  },
  ISO_14001: {
    name: "ISO 14001", 
    description: "Sistema de Gestão Ambiental",
    color: "hsl(142, 76%, 36%)",
    icon: Leaf,
    bgClass: "bg-gradient-to-br from-green-50 to-green-100",
    borderClass: "border-green-200"
  },
  ISO_45001: {
    name: "ISO 45001",
    description: "Sistema de Gestão de SSO",
    color: "hsl(48, 96%, 53%)",
    icon: Shield,
    bgClass: "bg-gradient-to-br from-yellow-50 to-yellow-100",
    borderClass: "border-yellow-200"
  }
};

export function MultiStandardDashboard({ data }: MultiStandardDashboardProps) {
  const complianceColor = (value: number) => {
    if (value >= 90) return "text-green-600";
    if (value >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const riskLevelColor = (level: string) => {
    switch (level) {
      case "low": return "hsl(142, 76%, 36%)";
      case "medium": return "hsl(48, 96%, 53%)";
      case "high": return "hsl(0, 84%, 60%)";
      default: return "hsl(var(--muted))";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header com Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Processos</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{data.overview.totalProcesses}</div>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>{data.overview.activeProcesses} ativos</span>
              <Badge variant="secondary" className="text-xs">{data.overview.draftProcesses} rascunhos</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Execução</CardTitle>
            <Target className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{data.performance.executionRate}%</div>
            <Progress value={data.performance.executionRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{data.performance.avgCompletionTime}d</div>
            <p className="text-xs text-muted-foreground">Conclusão de processos</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conformidade Geral</CardTitle>
            <CheckCircle className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {Math.round(Object.values(data.byStandard).reduce((acc, std) => acc + std.compliance, 0) / 3)}%
            </div>
            <p className="text-xs text-muted-foreground">Média das normas</p>
          </CardContent>
        </Card>
      </div>

      {/* Alertas */}
      {data.alerts.length > 0 && (
        <div className="space-y-2">
          {data.alerts.slice(0, 3).map((alert) => (
            <Alert key={alert.id} className={`${
              alert.type === "error" ? "border-red-200 bg-red-50" :
              alert.type === "warning" ? "border-yellow-200 bg-yellow-50" :
              "border-blue-200 bg-blue-50"
            }`}>
              <AlertTriangle className={`h-4 w-4 ${
                alert.type === "error" ? "text-red-600" :
                alert.type === "warning" ? "text-yellow-600" :
                "text-blue-600"
              }`} />
              <AlertDescription className="flex justify-between items-center">
                <span>{alert.message}</span>
                {alert.standard && (
                  <Badge variant="outline" className="ml-2">
                    {standardConfig[alert.standard].name}
                  </Badge>
                )}
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Tabs por Norma */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="ISO_9001" className="text-blue-600">ISO 9001</TabsTrigger>
          <TabsTrigger value="ISO_14001" className="text-green-600">ISO 14001</TabsTrigger>
          <TabsTrigger value="ISO_45001" className="text-yellow-600">ISO 45001</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tendência Mensal */}
            <Card>
              <CardHeader>
                <CardTitle>Tendência de Performance</CardTitle>
                <CardDescription>Processos e conformidade por mês</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data.performance.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="processes" stroke="hsl(var(--primary))" name="Processos" />
                    <Line type="monotone" dataKey="compliance" stroke="hsl(142, 76%, 36%)" name="Conformidade %" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Distribuição de Riscos */}
            <Card>
              <CardHeader>
                <CardTitle>Distribuição de Riscos</CardTitle>
                <CardDescription>Por nível de criticidade</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data.performance.riskDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ level, percent }) => `${level} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {data.performance.riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={riskLevelColor(entry.level)} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tabs específicas por norma */}
        {Object.entries(standardConfig).map(([standard, config]) => {
          const standardData = data.byStandard[standard as ISOStandard];
          const IconComponent = config.icon;
          
          return (
            <TabsContent key={standard} value={standard} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className={`${config.bgClass} ${config.borderClass}`}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{config.name}</CardTitle>
                    <IconComponent className="h-5 w-5" style={{ color: config.color }} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: config.color }}>
                      {standardData.processes}
                    </div>
                    <p className="text-xs text-muted-foreground">{config.description}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Conformidade</CardTitle>
                    <CheckCircle className={`h-4 w-4 ${complianceColor(standardData.compliance)}`} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${complianceColor(standardData.compliance)}`}>
                      {standardData.compliance}%
                    </div>
                    <Progress value={standardData.compliance} className="mt-2" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Riscos Ativos</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-orange-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-500">{standardData.risks}</div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <TrendingUp className="h-3 w-3 text-green-500" />
                      <span>{standardData.improvements} melhorias</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Seção específica da norma */}
              <Card>
                <CardHeader>
                  <CardTitle>Requisitos Específicos - {config.name}</CardTitle>
                  <CardDescription>{config.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {standard === "ISO_9001" && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="text-sm font-medium text-blue-800">Foco no Cliente</div>
                        <div className="text-lg font-bold text-blue-600">85%</div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="text-sm font-medium text-blue-800">Melhoria Contínua</div>
                        <div className="text-lg font-bold text-blue-600">92%</div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="text-sm font-medium text-blue-800">Controle de Documentos</div>
                        <div className="text-lg font-bold text-blue-600">78%</div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="text-sm font-medium text-blue-800">Gestão de Processos</div>
                        <div className="text-lg font-bold text-blue-600">88%</div>
                      </div>
                    </div>
                  )}
                  {standard === "ISO_14001" && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="text-sm font-medium text-green-800">Aspectos Ambientais</div>
                        <div className="text-lg font-bold text-green-600">15</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="text-sm font-medium text-green-800">Impactos Significativos</div>
                        <div className="text-lg font-bold text-green-600">8</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="text-sm font-medium text-green-800">Objetivos Ambientais</div>
                        <div className="text-lg font-bold text-green-600">12</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="text-sm font-medium text-green-800">Conformidade Legal</div>
                        <div className="text-lg font-bold text-green-600">95%</div>
                      </div>
                    </div>
                  )}
                  {standard === "ISO_45001" && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="text-sm font-medium text-yellow-800">Perigos Identificados</div>
                        <div className="text-lg font-bold text-yellow-600">23</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="text-sm font-medium text-yellow-800">Riscos Críticos</div>
                        <div className="text-lg font-bold text-yellow-600">5</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="text-sm font-medium text-yellow-800">Participação</div>
                        <div className="text-lg font-bold text-yellow-600">87%</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="text-sm font-medium text-yellow-800">Investigações</div>
                        <div className="text-lg font-bold text-yellow-600">3</div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}