
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { StandardType, Indicator } from "@/types/indicator";
import { mockIndicators, trendData, standardLabels } from "./dashboard/IndicatorMockData";
import { StandardStatsCards } from "./dashboard/StandardStatsCards";
import { MetricsCards } from "./dashboard/MetricsCards";
import { TrendChart } from "./dashboard/TrendChart";
import { StatusPieChart } from "./dashboard/StatusPieChart";
import { AlertCards } from "./dashboard/AlertCards";

interface IndicatorsDashboardProps {
  onViewIndicator?: (indicator: Indicator) => void;
}

export const IndicatorsDashboard = ({ onViewIndicator }: IndicatorsDashboardProps) => {
  const [selectedStandard, setSelectedStandard] = useState<string>("all");

  const filteredMetrics = selectedStandard === "all" 
    ? mockIndicators 
    : mockIndicators.filter(metric => metric.applicableStandards.includes(selectedStandard as StandardType));

  const handleViewIndicator = (indicator: Indicator) => {
    if (onViewIndicator) {
      onViewIndicator(indicator);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter by Standard */}
      <div className="flex items-center gap-4">
        <Select value={selectedStandard} onValueChange={setSelectedStandard}>
          <SelectTrigger className="w-[300px]">
            <SelectValue placeholder="Filtrar por norma" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(standardLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Standard-specific overview cards */}
      <StandardStatsCards metrics={mockIndicators} standardLabels={standardLabels} />

      {/* Main metrics cards */}
      <MetricsCards metrics={filteredMetrics} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TrendChart data={trendData} />
        <StatusPieChart 
          metrics={filteredMetrics} 
          selectedStandardLabel={standardLabels[selectedStandard as keyof typeof standardLabels]} 
        />
      </div>

      {/* Standard-specific alerts with functional buttons */}
      <AlertCards metrics={filteredMetrics} onViewIndicator={handleViewIndicator} />
    </div>
  );
};
