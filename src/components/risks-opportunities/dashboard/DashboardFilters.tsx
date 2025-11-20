
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, Shield, Leaf, HardHat } from "lucide-react";
import { ISOStandard } from "@/types/multi-standard";

interface DashboardFiltersProps {
  dateFilter: string;
  responsibleFilter: string;
  standardFilter: string;
  onDateFilterChange: (value: string) => void;
  onResponsibleFilterChange: (value: string) => void;
  onStandardFilterChange: (value: string) => void;
}

const responsibleOptions = [
  { id: "user-1", name: "Ana Silva" },
  { id: "user-2", name: "Carlos Santos" },
  { id: "user-3", name: "Marina Oliveira" }
];

export function DashboardFilters({
  dateFilter,
  responsibleFilter,
  standardFilter,
  onDateFilterChange,
  onResponsibleFilterChange,
  onStandardFilterChange,
}: DashboardFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select value={dateFilter} onValueChange={onDateFilterChange}>
        <SelectTrigger className="w-[180px]">
          <Calendar className="mr-2 h-4 w-4" />
          <SelectValue placeholder="Filtrar por período" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os períodos</SelectItem>
          <SelectItem value="last30">Últimos 30 dias</SelectItem>
          <SelectItem value="last90">Últimos 90 dias</SelectItem>
          <SelectItem value="thisYear">Este ano</SelectItem>
        </SelectContent>
      </Select>
      
      <Select value={responsibleFilter} onValueChange={onResponsibleFilterChange}>
        <SelectTrigger className="w-[180px]">
          <Users className="mr-2 h-4 w-4" />
          <SelectValue placeholder="Filtrar por responsável" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os responsáveis</SelectItem>
          {responsibleOptions.map(option => (
            <SelectItem key={option.id} value={option.id}>{option.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={standardFilter} onValueChange={onStandardFilterChange}>
        <SelectTrigger className="w-[180px]">
          <Shield className="mr-2 h-4 w-4" />
          <SelectValue placeholder="Filtrar por norma" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as normas</SelectItem>
          <SelectItem value="ISO_9001">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              ISO 9001
            </div>
          </SelectItem>
          <SelectItem value="ISO_14001">
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4" />
              ISO 14001
            </div>
          </SelectItem>
          <SelectItem value="ISO_45001">
            <div className="flex items-center gap-2">
              <HardHat className="h-4 w-4" />
              ISO 45001
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
