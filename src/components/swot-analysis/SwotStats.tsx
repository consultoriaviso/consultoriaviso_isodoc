
import { Card, CardContent } from "@/components/ui/card";
import { SwotAnalysis } from "@/types/swot-analysis";
import { Star, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react";

interface SwotStatsProps {
  analyses: SwotAnalysis[];
}

export function SwotStats({ analyses }: SwotStatsProps) {
  const totalAnalyses = analyses.length;
  
  // Count total factors by type across all analyses
  const totalStrengths = analyses.reduce((sum, analysis) => sum + analysis.strengths.length, 0);
  const totalWeaknesses = analyses.reduce((sum, analysis) => sum + analysis.weaknesses.length, 0);
  const totalOpportunities = analyses.reduce((sum, analysis) => sum + analysis.opportunities.length, 0);
  const totalThreats = analyses.reduce((sum, analysis) => sum + analysis.threats.length, 0);
  
  // Count active vs. resolved factors
  const totalActive = analyses.reduce((sum, analysis) => {
    return sum + 
      analysis.strengths.filter(f => f.status === 'active').length +
      analysis.weaknesses.filter(f => f.status === 'active').length +
      analysis.opportunities.filter(f => f.status === 'active').length +
      analysis.threats.filter(f => f.status === 'active').length;
  }, 0);
  
  const totalResolved = analyses.reduce((sum, analysis) => {
    return sum + 
      analysis.strengths.filter(f => f.status === 'resolved').length +
      analysis.weaknesses.filter(f => f.status === 'resolved').length +
      analysis.opportunities.filter(f => f.status === 'resolved').length +
      analysis.threats.filter(f => f.status === 'resolved').length;
  }, 0);

  const stats = [
    {
      title: "Análises SWOT",
      value: totalAnalyses.toString(),
      description: "Total",
      icon: Star,
      color: "text-blue-500",
      bgColor: "bg-blue-100",
    },
    {
      title: "Forças",
      value: totalStrengths.toString(),
      description: "Identificadas",
      icon: Star,
      color: "text-green-500",
      bgColor: "bg-green-100",
    },
    {
      title: "Fraquezas",
      value: totalWeaknesses.toString(),
      description: "Identificadas",
      icon: AlertTriangle,
      color: "text-red-500",
      bgColor: "bg-red-100",
    },
    {
      title: "Oportunidades",
      value: totalOpportunities.toString(),
      description: "Identificadas",
      icon: ArrowUp,
      color: "text-blue-500",
      bgColor: "bg-blue-100",
    },
    {
      title: "Ameaças",
      value: totalThreats.toString(),
      description: "Identificadas",
      icon: ArrowDown,
      color: "text-amber-500",
      bgColor: "bg-amber-100",
    },
    {
      title: "Fatores Ativos",
      value: totalActive.toString(),
      description: "Em tratamento",
      icon: AlertTriangle,
      color: "text-purple-500",
      bgColor: "bg-purple-100",
    },
    {
      title: "Fatores Resolvidos",
      value: totalResolved.toString(),
      description: "Concluídos",
      icon: Star,
      color: "text-green-500",
      bgColor: "bg-green-100",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4 flex items-center space-x-4">
            <div className={`p-2 rounded-full ${stat.bgColor}`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </p>
              <div className="flex items-baseline space-x-2">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
