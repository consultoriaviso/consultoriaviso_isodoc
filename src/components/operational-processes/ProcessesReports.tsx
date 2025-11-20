
import { useState } from "react";
import { useOperationalProcesses } from "@/hooks/useOperationalProcesses";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Calendar, Download } from "lucide-react";
import { DateRange } from "react-day-picker";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import { toast } from "sonner";

export function ProcessesReports() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined
  });
  
  const { getStats, isLoading } = useOperationalProcesses();
  const stats = getStats();

  const generateReport = () => {
    if (!dateRange?.from || !dateRange?.to) {
      toast.error("Selecione um período para gerar o relatório");
      return;
    }
    
    toast.success("Relatório gerado com sucesso. Fazendo download...");
    
    // In a real app, this would call an API to generate a PDF/Excel report
    console.log("Generating report for:", dateRange);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Relatórios de Processos</CardTitle>
          <CardDescription>
            Gere relatórios dos processos operacionais e suas execuções
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Período do Relatório</h3>
              <DatePickerWithRange
                date={dateRange}
                setDate={setDateRange}
              />
              <div className="flex space-x-2 mt-4">
                <Button onClick={generateReport} disabled={isLoading || !dateRange?.from || !dateRange?.to}>
                  <FileText className="mr-2 h-4 w-4" />
                  Gerar Relatório
                </Button>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Relatórios Disponíveis</h3>
              <div className="space-y-2">
                <ReportCard 
                  title="Execuções por Processo"
                  description="Lista todas as execuções agrupadas por processo"
                  icon={<Calendar className="h-5 w-5" />}
                  onClick={() => {
                    if (!dateRange?.from || !dateRange?.to) {
                      toast.error("Selecione um período para gerar o relatório");
                      return;
                    }
                    toast.success("Gerando relatório de execuções por processo");
                  }}
                />
                
                <ReportCard 
                  title="Análise de Desvios"
                  description="Relatório detalhado sobre desvios nos processos"
                  icon={<FileText className="h-5 w-5" />}
                  onClick={() => {
                    if (!dateRange?.from || !dateRange?.to) {
                      toast.error("Selecione um período para gerar o relatório");
                      return;
                    }
                    toast.success("Gerando relatório de análise de desvios");
                  }}
                />
                
                <ReportCard 
                  title="Desempenho de Processos"
                  description="Análise de desempenho com base nos indicadores"
                  icon={<FileText className="h-5 w-5" />}
                  onClick={() => {
                    if (!dateRange?.from || !dateRange?.to) {
                      toast.error("Selecione um período para gerar o relatório");
                      return;
                    }
                    toast.success("Gerando relatório de desempenho de processos");
                  }}
                />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 border-t">
            <StatCard 
              title="Total de Processos" 
              value={stats.totalProcesses.toString()} 
              description="Processos cadastrados" 
            />
            <StatCard 
              title="Processos Ativos" 
              value={stats.activeProcesses.toString()} 
              description="Em operação" 
            />
            <StatCard 
              title="Execuções Concluídas" 
              value={stats.completedExecutions.toString()} 
              description="Total no período" 
            />
            <StatCard 
              title="Execuções em Atraso" 
              value={stats.plannedExecutions.toString()} 
              description="Com desvios" 
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface ReportCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
}

function ReportCard({ title, description, icon, onClick }: ReportCardProps) {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="flex items-center space-x-4">
        <div className="bg-secondary p-2 rounded">{icon}</div>
        <div>
          <h4 className="font-medium">{title}</h4>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <Button variant="ghost" size="sm" onClick={onClick}>
        <Download className="h-4 w-4" />
      </Button>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  description: string;
}

function StatCard({ title, value, description }: StatCardProps) {
  return (
    <div className="bg-secondary/30 rounded-lg p-4">
      <h4 className="text-sm font-medium">{title}</h4>
      <div className="text-2xl font-bold mt-1">{value}</div>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
    </div>
  );
}
