
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Indicator, StandardType } from "@/types/indicator";

interface StandardStatsCardsProps {
  metrics: Indicator[];
  standardLabels: Record<string, string>;
}

export const StandardStatsCards = ({ metrics, standardLabels }: StandardStatsCardsProps) => {
  const standardStats = {
    ISO_9001: {
      total: metrics.filter(m => m.applicableStandards.includes("ISO_9001")).length,
      conforme: metrics.filter(m => m.applicableStandards.includes("ISO_9001") && m.status === "conforme").length,
    },
    ISO_14001: {
      total: metrics.filter(m => m.applicableStandards.includes("ISO_14001")).length,
      conforme: metrics.filter(m => m.applicableStandards.includes("ISO_14001") && m.status === "conforme").length,
    },
    ISO_45001: {
      total: metrics.filter(m => m.applicableStandards.includes("ISO_45001")).length,
      conforme: metrics.filter(m => m.applicableStandards.includes("ISO_45001") && m.status === "conforme").length,
    },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Object.entries(standardStats).map(([standard, stats]) => (
        <Card key={standard} className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              {standardLabels[standard as keyof typeof standardLabels]}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{stats.conforme}/{stats.total}</div>
              <Badge variant={stats.conforme === stats.total ? "default" : "secondary"}>
                {Math.round((stats.conforme / stats.total) * 100)}%
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Indicadores conformes
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
