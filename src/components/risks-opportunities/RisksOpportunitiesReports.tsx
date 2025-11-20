
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiskOpportunity } from "@/types/risk-opportunity";
import { supabase } from "@/integrations/supabase/client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Button } from "@/components/ui/button";
import { FileDown, Filter } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DatePicker } from "@/components/ui/date-picker";
import { format, subMonths, startOfMonth, endOfMonth, differenceInMonths } from "date-fns";
import { pt } from "date-fns/locale";
import { ChartContainer } from "@/components/ui/chart";

export const RisksOpportunitiesReports = () => {
  const [risksOpportunities, setRisksOpportunities] = useState<RiskOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: subMonths(new Date(), 6),
    to: new Date()
  });
  const [reportType, setReportType] = useState<string>("distribution");
  
  // Define custom colors for charts
  const COLORS = {
    risks: "#ef4444",
    opportunities: "#3b82f6",
    resolved: "#10b981",
    inProgress: "#f59e0b",
    open: "#6366f1",
    low: "#84cc16",
    medium: "#eab308",
    high: "#ef4444"
  };
  
  const TYPE_COLORS = ['#ef4444', '#3b82f6'];
  const STATUS_COLORS = ['#6366f1', '#f59e0b', '#10b981'];
  const PRIORITY_COLORS = ['#84cc16', '#eab308', '#ef4444'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        let query = supabase.from('risks_opportunities').select('*');
        
        // Apply date filters if both dates are set
        if (dateRange.from && dateRange.to) {
          query = query
            .gte('created_at', dateRange.from.toISOString())
            .lte('created_at', dateRange.to.toISOString());
        }
        
        const { data, error } = await query;

        if (error) {
          throw error;
        }

        if (data) {
          setRisksOpportunities(data as RiskOpportunity[]);
        }
      } catch (error) {
        console.error('Error fetching risks and opportunities:', error);
        toast.error('Erro ao carregar dados para relatório');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  const exportToCsv = () => {
    try {
      if (risksOpportunities.length === 0) {
        toast.error('Não há dados para exportar');
        return;
      }

      // Create CSV header row
      const headers = [
        'ID',
        'Tipo',
        'Descrição',
        'Contexto',
        'Prioridade',
        'Probabilidade',
        'Impacto',
        'Ação Proposta',
        'Prazo',
        'Status',
        'Data de Criação',
        'Última Atualização',
      ].join(',');

      // Create CSV rows from data
      const csvRows = risksOpportunities.map((item) => {
        return [
          item.id,
          item.type === 'risco' ? 'Risco' : 'Oportunidade',
          `"${item.description.replace(/"/g, '""')}"`, // Handle quotes in text
          `"${item.context ? item.context.replace(/"/g, '""') : ''}"`,
          item.priority === 'baixa' ? 'Baixa' : item.priority === 'media' ? 'Média' : 'Alta',
          item.probability,
          item.impact,
          `"${item.proposed_action ? item.proposed_action.replace(/"/g, '""') : ''}"`,
          item.deadline ? new Date(item.deadline).toLocaleDateString('pt-BR') : '',
          item.status === 'aberto' ? 'Aberto' : item.status === 'em_andamento' ? 'Em Andamento' : 'Resolvido',
          new Date(item.created_at).toLocaleDateString('pt-BR'),
          new Date(item.updated_at).toLocaleDateString('pt-BR'),
        ].join(',');
      });

      // Combine header and rows
      const csvContent = [headers, ...csvRows].join('\n');

      // Create a blob with the CSV content
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      // Create a temporary link and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `riscos-oportunidades-${format(new Date(), 'yyyy-MM-dd')}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Relatório exportado com sucesso');
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('Erro ao exportar relatório');
    }
  };

  const exportToPdf = () => {
    toast.info('Exportação para PDF será implementada em breve');
  };

  // Create trend data by month
  const prepareTrendData = () => {
    if (!dateRange.from || !dateRange.to) return [];
    
    const monthlyData: Record<string, any>[] = [];
    const months = Math.abs(differenceInMonths(dateRange.to, dateRange.from)) + 1;
    
    // Create empty data for each month in range
    for (let i = 0; i < months; i++) {
      const currentMonth = subMonths(dateRange.to, i);
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(currentMonth);
      const monthKey = format(currentMonth, 'yyyy-MM');
      
      // Filter data for current month
      const monthRisks = risksOpportunities.filter(item => 
        item.type === 'risco' && 
        new Date(item.created_at) >= monthStart &&
        new Date(item.created_at) <= monthEnd
      ).length;
      
      const monthOpportunities = risksOpportunities.filter(item => 
        item.type === 'oportunidade' && 
        new Date(item.created_at) >= monthStart &&
        new Date(item.created_at) <= monthEnd
      ).length;
      
      const resolvedRisks = risksOpportunities.filter(item => 
        item.type === 'risco' &&
        item.status === 'resolvido' &&
        new Date(item.created_at) >= monthStart &&
        new Date(item.created_at) <= monthEnd
      ).length;
      
      const implementedOpportunities = risksOpportunities.filter(item => 
        item.type === 'oportunidade' &&
        item.status === 'resolvido' &&
        new Date(item.created_at) >= monthStart &&
        new Date(item.created_at) <= monthEnd
      ).length;
      
      monthlyData.push({
        name: format(currentMonth, 'MMM/yy', { locale: pt }),
        riscos: monthRisks,
        oportunidades: monthOpportunities,
        riscos_resolvidos: resolvedRisks,
        oportunidades_resolvidas: implementedOpportunities,
        month: monthKey
      });
    }
    
    // Reverse to show oldest first
    return monthlyData.reverse();
  };

  // Prepare data for pie charts
  const typePieData = [
    { name: 'Riscos', value: risksOpportunities.filter(item => item.type === 'risco').length },
    { name: 'Oportunidades', value: risksOpportunities.filter(item => item.type === 'oportunidade').length }
  ];

  const statusPieData = [
    { 
      name: 'Abertos', 
      value: risksOpportunities.filter(item => item.status === 'aberto').length 
    },
    { 
      name: 'Em Andamento', 
      value: risksOpportunities.filter(item => item.status === 'em_andamento').length 
    },
    { 
      name: 'Resolvidos', 
      value: risksOpportunities.filter(item => item.status === 'resolvido').length 
    }
  ];

  const priorityPieData = [
    { 
      name: 'Baixa', 
      value: risksOpportunities.filter(item => item.priority === 'baixa').length 
    },
    { 
      name: 'Média', 
      value: risksOpportunities.filter(item => item.priority === 'media').length 
    },
    { 
      name: 'Alta', 
      value: risksOpportunities.filter(item => item.priority === 'alta').length 
    }
  ];

  const impactData = [];
  for (let impact = 1; impact <= 5; impact++) {
    const riskCount = risksOpportunities.filter(item => 
      item.type === 'risco' && item.impact === impact
    ).length;
    
    const opportunityCount = risksOpportunities.filter(item => 
      item.type === 'oportunidade' && item.impact === impact
    ).length;
    
    impactData.push({
      name: `Nível ${impact}`,
      riscos: riskCount,
      oportunidades: opportunityCount
    });
  }

  const hasData = risksOpportunities.length > 0;
  const trendData = prepareTrendData();

  if (loading) {
    return <div className="flex justify-center items-center h-64">Carregando relatórios...</div>;
  }

  // Render different chart based on selected report type
  const renderReportChart = () => {
    switch (reportType) {
      case 'distribution':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Distribuição por Tipo</CardTitle>
              </CardHeader>
              <CardContent className="h-[250px] md:h-[300px]">
                {hasData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={typePieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {typePieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={TYPE_COLORS[index % TYPE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`${value} ${value === 1 ? 'registro' : 'registros'}`, null]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    Nenhum dado disponível
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Distribuição por Status</CardTitle>
              </CardHeader>
              <CardContent className="h-[250px] md:h-[300px]">
                {hasData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusPieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`${value} ${value === 1 ? 'registro' : 'registros'}`, null]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    Nenhum dado disponível
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Distribuição por Prioridade</CardTitle>
              </CardHeader>
              <CardContent className="h-[250px] md:h-[300px]">
                {hasData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={priorityPieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {priorityPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[index % PRIORITY_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`${value} ${value === 1 ? 'registro' : 'registros'}`, null]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    Nenhum dado disponível
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
        
      case 'trend':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Tendência de Registros ao Longo do Tempo</CardTitle>
            </CardHeader>
            <CardContent className="h-[400px]">
              {trendData.length > 0 ? (
                <ChartContainer
                  config={{
                    riscos: { color: COLORS.risks },
                    oportunidades: { color: COLORS.opportunities },
                    riscos_resolvidos: { color: COLORS.resolved },
                    oportunidades_resolvidas: { color: COLORS.resolved },
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="riscos" name="Riscos" stroke={COLORS.risks} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="oportunidades" name="Oportunidades" stroke={COLORS.opportunities} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="riscos_resolvidos" name="Riscos resolvidos" stroke={COLORS.resolved} strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Selecione um intervalo de datas válido para ver os dados de tendência
                </div>
              )}
            </CardContent>
          </Card>
        );
        
      case 'impact':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Distribuição por Nível de Impacto</CardTitle>
            </CardHeader>
            <CardContent className="h-[400px]">
              {hasData ? (
                <ChartContainer
                  config={{
                    riscos: { color: COLORS.risks },
                    oportunidades: { color: COLORS.opportunities },
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={impactData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="riscos" 
                        name="Riscos" 
                        stackId="1"
                        stroke={COLORS.risks} 
                        fill={COLORS.risks} 
                        fillOpacity={0.6}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="oportunidades" 
                        name="Oportunidades"
                        stackId="2" 
                        stroke={COLORS.opportunities} 
                        fill={COLORS.opportunities}
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Nenhum dado disponível para análise de impacto
                </div>
              )}
            </CardContent>
          </Card>
        );
        
      default:
        return (
          <div className="text-center text-gray-500">
            Selecione um tipo de relatório para visualizar
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tipo de relatório" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="distribution">Distribuição</SelectItem>
                <SelectItem value="trend">Tendência</SelectItem>
                <SelectItem value="impact">Análise de Impacto</SelectItem>
              </SelectContent>
            </Select>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-10">
                  <Filter className="mr-2 h-4 w-4" />
                  <span>Período</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-4" align="start">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Período de análise</h4>
                    <div className="flex flex-col gap-2">
                      <div className="grid gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">Início:</span>
                          <DatePicker 
                            date={dateRange.from} 
                            setDate={(date) => setDateRange(prev => ({ ...prev, from: date }))}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">Fim:</span>
                          <DatePicker 
                            date={dateRange.to} 
                            setDate={(date) => setDateRange(prev => ({ ...prev, to: date }))}
                          />
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => setDateRange({ from: subMonths(new Date(), 6), to: new Date() })}
                      >
                        Últimos 6 meses
                      </Button>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button onClick={exportToCsv} variant="outline" className="flex-1 md:flex-none">
            <FileDown className="mr-2 h-4 w-4" /> Exportar CSV
          </Button>
          <Button onClick={exportToPdf} variant="default" className="flex-1 md:flex-none">
            <FileDown className="mr-2 h-4 w-4" /> Exportar PDF
          </Button>
        </div>
      </div>

      {renderReportChart()}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resumo Estatístico</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total de Registros</p>
              <p className="text-2xl font-bold">{risksOpportunities.length}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Registros Abertos</p>
              <p className="text-2xl font-bold">
                {risksOpportunities.filter(item => item.status === 'aberto').length}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Alta Prioridade</p>
              <p className="text-2xl font-bold">
                {risksOpportunities.filter(item => item.priority === 'alta').length}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Impacto Médio</p>
              <p className="text-2xl font-bold">
                {risksOpportunities.length > 0 
                  ? (risksOpportunities.reduce((acc, item) => acc + item.impact, 0) / risksOpportunities.length).toFixed(1)
                  : '0'}
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="font-medium text-blue-800 mb-2">Análise de Conformidade ISO 9001:2015</h4>
            <p className="text-sm text-blue-700">
              {risksOpportunities.filter(item => item.status === 'resolvido').length > 0 
                ? `Conforme exigido pela cláusula 6.1 da ISO 9001:2015, ${risksOpportunities.filter(item => item.status === 'resolvido').length} riscos e oportunidades foram tratados adequadamente, representando ${((risksOpportunities.filter(item => item.status === 'resolvido').length / risksOpportunities.length) * 100).toFixed(0)}% do total de registros.`
                : 'Conforme exigido pela cláusula 6.1 da ISO 9001:2015, é necessário planejar ações para abordar riscos e oportunidades, porém nenhum registro foi concluído no período atual.'
              }
            </p>
            {risksOpportunities.filter(item => item.priority === 'alta' && item.status !== 'resolvido').length > 0 && (
              <p className="text-sm text-red-700 mt-2">
                Atenção: Existem {risksOpportunities.filter(item => item.priority === 'alta' && item.status !== 'resolvido').length} registros de alta prioridade não resolvidos que requerem ação imediata.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
