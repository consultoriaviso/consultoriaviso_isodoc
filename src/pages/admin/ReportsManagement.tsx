
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, BarChart, FileSpreadsheet, Calendar, FileText } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";

interface ReportType {
  id: string;
  name: string;
  description: string;
  formats: string[];
  icon: React.ReactNode;
  frequency: string;
  lastGenerated?: string;
}

export default function ReportsManagement() {
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  // Define financial reports
  const financialReports: ReportType[] = [
    {
      id: "revenue",
      name: "Relatório de Receita",
      description: "Relatório detalhado das receitas por período, incluindo MRR e ARR",
      formats: ["CSV", "PDF", "XLSX"],
      icon: <BarChart className="h-8 w-8" />,
      frequency: "Mensal",
      lastGenerated: undefined
    },
    {
      id: "invoices",
      name: "Notas Fiscais",
      description: "Relatório consolidado de todas as notas fiscais emitidas no período",
      formats: ["CSV", "PDF"],
      icon: <FileText className="h-8 w-8" />,
      frequency: "Mensal",
      lastGenerated: undefined
    },
    {
      id: "payments",
      name: "Pagamentos",
      description: "Detalhe de todos os pagamentos recebidos, incluindo métodos de pagamento",
      formats: ["CSV", "XLSX"],
      icon: <FileSpreadsheet className="h-8 w-8" />,
      frequency: "Semanal",
      lastGenerated: undefined
    },
  ];

  // Define client reports
  const clientReports: ReportType[] = [
    {
      id: "clients",
      name: "Lista de Clientes",
      description: "Relatório com todos os clientes ativos e seus respectivos planos",
      formats: ["CSV", "PDF", "XLSX"],
      icon: <FileSpreadsheet className="h-8 w-8" />,
      frequency: "Sob demanda",
    },
    {
      id: "churn",
      name: "Análise de Churn",
      description: "Relatório de cancelamentos com motivos e taxa de churn",
      formats: ["PDF", "XLSX"],
      icon: <BarChart className="h-8 w-8" />,
      frequency: "Mensal",
      lastGenerated: "01/06/2023"
    },
    {
      id: "usage",
      name: "Uso da Plataforma",
      description: "Relatório de utilização de recursos por cliente",
      formats: ["CSV", "XLSX"],
      icon: <FileSpreadsheet className="h-8 w-8" />,
      frequency: "Semanal",
      lastGenerated: "18/06/2023"
    },
  ];

  // Define operational reports
  const operationalReports: ReportType[] = [
    {
      id: "trials",
      name: "Conversão de Trials",
      description: "Taxa de conversão de períodos trial para assinaturas pagas",
      formats: ["PDF", "XLSX"],
      icon: <BarChart className="h-8 w-8" />,
      frequency: "Mensal",
      lastGenerated: undefined
    },
    {
      id: "support",
      name: "Atendimento ao Cliente",
      description: "Relatório de tickets de suporte e tempo de resolução",
      formats: ["CSV", "PDF"],
      icon: <FileText className="h-8 w-8" />,
      frequency: "Semanal",
      lastGenerated: undefined
    },
    {
      id: "system",
      name: "Status do Sistema",
      description: "Relatório de uptime e performance da plataforma",
      formats: ["PDF"],
      icon: <BarChart className="h-8 w-8" />,
      frequency: "Diário",
      lastGenerated: undefined
    },
  ];

  const handleGenerateReport = (report: ReportType) => {
    if (!startDate || !endDate) {
      toast.error("Selecione um período para gerar o relatório");
      return;
    }

    toast.success(`Gerando relatório de ${report.name}. Você receberá uma notificação quando estiver pronto.`);
    
    // Simulate report generation
    setTimeout(() => {
      toast.success(`Relatório "${report.name}" gerado com sucesso!`);
    }, 3000);
  };

  const renderReportCard = (report: ReportType) => (
    <Card key={report.id} className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="mr-4 p-2 bg-primary/10 rounded-md">
            {report.icon}
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">{report.name}</CardTitle>
            <CardDescription>{report.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <div className="flex items-center">
            <Calendar className="mr-1 h-4 w-4 text-muted-foreground" />
            <span>Frequência: {report.frequency}</span>
          </div>
          {report.lastGenerated && (
            <div className="ml-auto text-xs text-muted-foreground">
              Última geração: {report.lastGenerated}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex-col items-start pt-0 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2 mb-2 sm:mb-0">
          {report.formats.map((format) => (
            <div
              key={format}
              className="px-2 py-1 text-xs font-medium bg-secondary rounded-md"
            >
              {format}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          onClick={() => handleGenerateReport(report)}
        >
          <Download className="mr-2 h-3 w-3" />
          Gerar
        </Button>
      </CardFooter>
    </Card>
  );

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
            <h1 className="text-3xl font-bold">Relatórios</h1>
            <p className="text-muted-foreground">
              Gerencie e gere relatórios para análise do negócio
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Período do Relatório</CardTitle>
            <CardDescription>
              Selecione o período para gerar os relatórios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <label className="text-sm font-medium">Data Inicial</label>
                <DatePicker date={startDate} setDate={setStartDate} />
              </div>
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <label className="text-sm font-medium">Data Final</label>
                <DatePicker date={endDate} setDate={setEndDate} />
              </div>
              <div className="mt-6">
                <Button
                  onClick={() => {
                    const today = new Date();
                    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                    setStartDate(firstDay);
                    setEndDate(lastDay);
                  }}
                >
                  Mês Atual
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <div className="text-sm text-muted-foreground">
              {startDate && endDate ? (
                <p>
                  Período selecionado: {format(startDate, "dd/MM/yyyy")} -{" "}
                  {format(endDate, "dd/MM/yyyy")}
                </p>
              ) : (
                <p>Selecione um período para gerar os relatórios</p>
              )}
            </div>
          </CardFooter>
        </Card>

        <Tabs defaultValue="financial">
          <TabsList className="mb-4">
            <TabsTrigger value="financial">Financeiros</TabsTrigger>
            <TabsTrigger value="clients">Clientes</TabsTrigger>
            <TabsTrigger value="operational">Operacionais</TabsTrigger>
          </TabsList>

          <TabsContent value="financial">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {financialReports.map((report) => renderReportCard(report))}
            </div>
          </TabsContent>

          <TabsContent value="clients">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {clientReports.map((report) => renderReportCard(report))}
            </div>
          </TabsContent>

          <TabsContent value="operational">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {operationalReports.map((report) => renderReportCard(report))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
