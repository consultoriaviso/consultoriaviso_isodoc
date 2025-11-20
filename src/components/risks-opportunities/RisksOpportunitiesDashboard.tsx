
import { useState, useEffect } from "react";
import { MultiStandardRiskOpportunity, ISOStandard } from "@/types/multi-standard";
import { supabase } from "@/integrations/supabase/client";
import { DashboardSkeleton } from "../ui/skeleton";
import { toast } from "sonner";
import { DashboardFilters } from "./dashboard/DashboardFilters";
import { StandardStatsCards } from "./dashboard/StandardStatsCards";
import { MainStatsCards } from "./dashboard/MainStatsCards";
import { DashboardCharts } from "./dashboard/DashboardCharts";

export const RisksOpportunitiesDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [risksOpportunities, setRisksOpportunities] = useState<MultiStandardRiskOpportunity[]>([]);
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [responsibleFilter, setResponsibleFilter] = useState<string>("all");
  const [standardFilter, setStandardFilter] = useState<string>("all");
  const [stats, setStats] = useState({
    totalRisks: 0,
    totalOpportunities: 0,
    resolvedRisks: 0,
    implementedOpportunities: 0,
    highPriorityRisks: 0,
    highPriorityOpportunities: 0,
    lastMonthRisksChange: 0,
    lastMonthOpportunitiesChange: 0,
    byStandard: {} as Record<ISOStandard, { risks: number; opportunities: number }>,
  });
  
  const standardLabels = {
    ISO_9001: "ISO 9001",
    ISO_14001: "ISO 14001", 
    ISO_45001: "ISO 45001",
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        let query = supabase.from('risks_opportunities').select('*');
        
        if (dateFilter === "last30") {
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          query = query.gte('created_at', thirtyDaysAgo.toISOString());
        } else if (dateFilter === "last90") {
          const ninetyDaysAgo = new Date();
          ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
          query = query.gte('created_at', ninetyDaysAgo.toISOString());
        }
        
        if (responsibleFilter !== "all") {
          query = query.eq('responsible_id', responsibleFilter);
        }

        const { data, error } = await query;

        if (error) {
          throw error;
        }

        if (data) {
          let filteredData = data.map(item => ({
            ...item,
            applicable_standards: item.applicable_standards || ['ISO_9001'],
            specific_fields: item.specific_fields || {},
          })) as MultiStandardRiskOpportunity[];
          
          // Apply standard filter
          if (standardFilter !== "all") {
            filteredData = filteredData.filter(item => 
              item.applicable_standards?.includes(standardFilter as ISOStandard)
            );
          }

          setRisksOpportunities(filteredData);
          calculateStats(filteredData);
        }
      } catch (error) {
        console.error('Error fetching risks and opportunities:', error);
        toast.error('Erro ao carregar dados do painel');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateFilter, responsibleFilter, standardFilter]);

  const calculateStats = (data: MultiStandardRiskOpportunity[]) => {
    const totalRisks = data.filter(item => item.type === 'risco').length;
    const totalOpportunities = data.filter(item => item.type === 'oportunidade').length;
    const resolvedRisks = data.filter(item => item.type === 'risco' && item.status === 'resolvido').length;
    const implementedOpportunities = data.filter(
      item => item.type === 'oportunidade' && item.status === 'resolvido'
    ).length;
    const highPriorityRisks = data.filter(item => item.type === 'risco' && item.priority === 'alta').length;
    const highPriorityOpportunities = data.filter(
      item => item.type === 'oportunidade' && item.priority === 'alta'
    ).length;
    
    // Calculate by standard
    const byStandard: Record<ISOStandard, { risks: number; opportunities: number }> = {
      ISO_9001: { risks: 0, opportunities: 0 },
      ISO_14001: { risks: 0, opportunities: 0 },
      ISO_45001: { risks: 0, opportunities: 0 },
    };

    data.forEach(item => {
      item.applicable_standards?.forEach(standard => {
        if (byStandard[standard]) {
          if (item.type === 'risco') {
            byStandard[standard].risks++;
          } else {
            byStandard[standard].opportunities++;
          }
        }
      });
    });
    
    // Calculate trend data (mock data for demonstration)
    const lastMonthRisksChange = totalRisks ? Math.floor((Math.random() * 20) - 10) : 0;
    const lastMonthOpportunitiesChange = totalOpportunities ? Math.floor((Math.random() * 20) - 5) : 0;

    setStats({
      totalRisks,
      totalOpportunities,
      resolvedRisks,
      implementedOpportunities,
      highPriorityRisks,
      highPriorityOpportunities,
      lastMonthRisksChange,
      lastMonthOpportunitiesChange,
      byStandard,
    });
  };

  const prepareChartData = () => {
    const statusCounts = [
      { name: 'Abertos', riscos: 0, oportunidades: 0 },
      { name: 'Em Andamento', riscos: 0, oportunidades: 0 },
      { name: 'Resolvidos', riscos: 0, oportunidades: 0 },
    ];

    risksOpportunities.forEach(item => {
      if (item.type === 'risco') {
        if (item.status === 'aberto') statusCounts[0].riscos++;
        if (item.status === 'em_andamento') statusCounts[1].riscos++;
        if (item.status === 'resolvido') statusCounts[2].riscos++;
      } else {
        if (item.status === 'aberto') statusCounts[0].oportunidades++;
        if (item.status === 'em_andamento') statusCounts[1].oportunidades++;
        if (item.status === 'resolvido') statusCounts[2].oportunidades++;
      }
    });

    return statusCounts;
  };

  const preparePriorityData = () => {
    const priorityCounts = [
      { name: 'Baixa', riscos: 0, oportunidades: 0 },
      { name: 'Média', riscos: 0, oportunidades: 0 },
      { name: 'Alta', riscos: 0, oportunidades: 0 },
    ];

    risksOpportunities.forEach(item => {
      if (item.type === 'risco') {
        if (item.priority === 'baixa') priorityCounts[0].riscos++;
        if (item.priority === 'media') priorityCounts[1].riscos++;
        if (item.priority === 'alta') priorityCounts[2].riscos++;
      } else {
        if (item.priority === 'baixa') priorityCounts[0].oportunidades++;
        if (item.priority === 'media') priorityCounts[1].oportunidades++;
        if (item.priority === 'alta') priorityCounts[2].oportunidades++;
      }
    });

    return priorityCounts;
  };

  // Prepare data for pie chart representation
  const prepareDistributionData = () => {
    return [
      { name: 'Riscos', value: stats.totalRisks, color: "#ef4444" },
      { name: 'Oportunidades', value: stats.totalOpportunities, color: "#3b82f6" }
    ];
  };

  const prepareStandardData = () => {
    return Object.entries(stats.byStandard).map(([standard, data]) => ({
      name: standardLabels[standard as ISOStandard],
      riscos: data.risks,
      oportunidades: data.opportunities,
      total: data.risks + data.opportunities,
    }));
  };

  // Filter items to high priority for cards
  const highPriorityRisks = risksOpportunities.filter(
    item => item.type === 'risco' && item.priority === 'alta'
  ).slice(0, 3);
  
  const highPriorityOpportunities = risksOpportunities.filter(
    item => item.type === 'oportunidade' && item.priority === 'alta'
  ).slice(0, 3);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const chartData = prepareChartData();
  const priorityData = preparePriorityData();
  const distributionData = prepareDistributionData();
  const standardData = prepareStandardData();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <DashboardFilters
          dateFilter={dateFilter}
          responsibleFilter={responsibleFilter}
          standardFilter={standardFilter}
          onDateFilterChange={setDateFilter}
          onResponsibleFilterChange={setResponsibleFilter}
          onStandardFilterChange={setStandardFilter}
        />
      </div>
      
      <StandardStatsCards stats={stats.byStandard} />

      <MainStatsCards 
        stats={stats}
        highPriorityRisks={highPriorityRisks}
        highPriorityOpportunities={highPriorityOpportunities}
      />

      <DashboardCharts 
        chartData={chartData}
        priorityData={priorityData}
        distributionData={distributionData}
        standardData={standardData}
        standardFilter={standardFilter}
      />
    </div>
  );
};
