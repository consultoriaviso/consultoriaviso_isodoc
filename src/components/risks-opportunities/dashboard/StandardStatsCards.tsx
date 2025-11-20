
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Leaf, HardHat } from "lucide-react";
import { ISOStandard } from "@/types/multi-standard";

interface StandardStatsCardsProps {
  stats: Record<ISOStandard, { risks: number; opportunities: number }>;
}

const standardIcons = {
  ISO_9001: Shield,
  ISO_14001: Leaf,
  ISO_45001: HardHat,
};

const standardLabels = {
  ISO_9001: "ISO 9001",
  ISO_14001: "ISO 14001", 
  ISO_45001: "ISO 45001",
};

export function StandardStatsCards({ stats }: StandardStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      {Object.entries(stats).map(([standard, data]) => {
        const Icon = standardIcons[standard as ISOStandard];
        const total = data.risks + data.opportunities;
        
        return (
          <Card key={standard} className="border rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {standardLabels[standard as ISOStandard]}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{total}</div>
              <div className="flex items-center gap-2 mt-2 text-xs">
                <span className="text-red-500">{data.risks} riscos</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-blue-500">{data.opportunities} oportunidades</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
