
import { useEffect, useState } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip, 
  Sector
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PieChartIcon, BarChart2, HelpCircle } from 'lucide-react';
import { 
  Tooltip as UITooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";

interface ChangeChartsProps {
  statusData: { name: string; value: number }[];
  onSelectStatus?: (status: string | null) => void;
}

export function ChangeCharts({ statusData, onSelectStatus }: ChangeChartsProps) {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);
  const [chartType, setChartType] = useState<'pie' | 'donut'>('donut');

  const COLORS = [
    '#E5E7EB', // Draft - Gray
    '#FEF3C7', // Pending - Yellow
    '#DBEAFE', // InProgress - Blue
    '#E9D5FF', // Approved - Purple
    '#D1FAE5', // Implemented - Green
    '#FEE2E2', // Rejected - Red
  ];
  
  const STATUS_COLORS = {
    'Draft': '#9CA3AF',
    'Pending': '#FBBF24',
    'InProgress': '#3B82F6',
    'Approved': '#8B5CF6',
    'Implemented': '#10B981',
    'Rejected': '#EF4444'
  };
  
  const RADIAN = Math.PI / 180;
  
  const statusMap: Record<string, string> = {
    'Draft': 'Rascunho',
    'Pending': 'Pendente',
    'InProgress': 'Em Andamento',
    'Approved': 'Aprovado',
    'Implemented': 'Implementado',
    'Rejected': 'Rejeitado'
  };

  const renderCustomizedLabel = ({ 
    cx, 
    cy, 
    midAngle, 
    innerRadius, 
    outerRadius, 
    percent, 
    index 
  }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null;

    return (
      <text 
        x={x} 
        y={y} 
        fill="#1F2937"
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight={500}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const renderActiveShape = (props: any) => {
    const { 
      cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle,
      fill, payload, percent, value 
    } = props;
    
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + (outerRadius + 10) * cos;
    const sy = cy + (outerRadius + 10) * sin;
    const mx = cx + (outerRadius + 30) * cos;
    const my = cy + (outerRadius + 30) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 22;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';

    const statusColor = STATUS_COLORS[payload.name as keyof typeof STATUS_COLORS] || fill;

    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 6}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={statusColor}
          opacity={0.8}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 6}
          outerRadius={outerRadius + 10}
          fill={statusColor}
        />
        <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={statusColor} fill="none" />
        <circle cx={ex} cy={ey} r={2} fill={statusColor} stroke="none" />
        <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#333" fontSize={12}>
          {statusMap[payload.name] || payload.name}
        </text>
        <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="#666" fontSize={12}>
          {`${value} mudanças (${(percent * 100).toFixed(1)}%)`}
        </text>
      </g>
    );
  };

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
    if (onSelectStatus && statusData[index]) {
      onSelectStatus(statusData[index].name);
    }
  };

  const onPieLeave = () => {
    setActiveIndex(undefined);
    if (onSelectStatus) {
      onSelectStatus(null);
    }
  };

  const hasData = statusData.some(d => d.value > 0);

  useEffect(() => {
    // Reset active index when data changes
    setActiveIndex(undefined);
    if (onSelectStatus) {
      onSelectStatus(null);
    }
  }, [statusData]);

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex items-center">
            <CardTitle>Distribuição por Status</CardTitle>
            <TooltipProvider>
              <UITooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <HelpCircle className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Clique em um status para filtrar a tabela</p>
                </TooltipContent>
              </UITooltip>
            </TooltipProvider>
          </div>
          <div className="flex gap-1">
            <Button 
              variant={chartType === 'pie' ? 'secondary' : 'outline'} 
              size="sm"
              onClick={() => setChartType('pie')}
              className="h-8"
            >
              <PieChartIcon className="h-4 w-4 mr-1" />
              Torta
            </Button>
            <Button 
              variant={chartType === 'donut' ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setChartType('donut')}
              className="h-8"
            >
              <BarChart2 className="h-4 w-4 mr-1" />
              Rosca
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center">
          <div className="w-full h-[320px] pt-4">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={activeIndex === undefined ? renderCustomizedLabel : undefined}
                    outerRadius={chartType === 'donut' ? 100 : 120}
                    innerRadius={chartType === 'donut' ? 60 : 0}
                    fill="#8884d8"
                    dataKey="value"
                    activeIndex={activeIndex}
                    activeShape={renderActiveShape}
                    onMouseEnter={onPieEnter}
                    onMouseLeave={onPieLeave}
                    onClick={(_, index) => {
                      if (onSelectStatus && statusData[index]) {
                        const status = statusData[index].name;
                        onSelectStatus(activeIndex === index ? null : status);
                        setActiveIndex(activeIndex === index ? undefined : index);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {statusData.map((_, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        stroke={STATUS_COLORS[statusData[index].name as keyof typeof STATUS_COLORS] || '#ccc'}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [`${value} mudanças`, null]}
                    labelFormatter={(name) => statusMap[name] || name}
                  />
                  <Legend 
                    formatter={(value) => statusMap[value] || value}
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full flex-col space-y-3 text-muted-foreground">
                <PieChartIcon className="h-16 w-16 text-muted-foreground/30" />
                <p>Nenhum dado para exibir</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
