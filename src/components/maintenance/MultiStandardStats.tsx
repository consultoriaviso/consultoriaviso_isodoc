
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MaintenanceStats, STANDARD_LABELS, ISOStandard } from "@/types/maintenance";
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Wrench,
  Leaf,
  Shield,
  Award
} from "lucide-react";

interface MultiStandardStatsProps {
  stats: MaintenanceStats;
}

export function MultiStandardStats({ stats }: MultiStandardStatsProps) {
  const getStandardIcon = (standard: ISOStandard) => {
    switch (standard) {
      case 'ISO_9001': return <Award className="h-4 w-4" />;
      case 'ISO_14001': return <Leaf className="h-4 w-4" />;
      case 'ISO_45001': return <Shield className="h-4 w-4" />;
    }
  };

  const getStandardColor = (standard: ISOStandard) => {
    switch (standard) {
      case 'ISO_9001': return 'text-blue-600';
      case 'ISO_14001': return 'text-green-600';
      case 'ISO_45001': return 'text-orange-600';
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Overall Stats */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total de Itens</CardTitle>
          <Wrench className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalEquipment + stats.totalSpaces}</div>
          <p className="text-xs text-muted-foreground">
            {stats.totalEquipment} equipamentos, {stats.totalSpaces} espaços
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Manutenções Agendadas</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.scheduledMaintenances}</div>
          <p className="text-xs text-muted-foreground">
            Próximas {stats.upcomingMaintenances} em 30 dias
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Concluídas</CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.completedMaintenances}</div>
          <p className="text-xs text-muted-foreground">
            Este mês
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Críticas</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.criticalIssues}</div>
          <p className="text-xs text-muted-foreground">
            Requerem atenção imediata
          </p>
        </CardContent>
      </Card>

      {/* Stats by Standard */}
      {(['ISO_9001', 'ISO_14001', 'ISO_45001'] as ISOStandard[]).map(standard => (
        <Card key={standard} className="md:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center space-x-2">
              <div className={getStandardColor(standard)}>
                {getStandardIcon(standard)}
              </div>
              <CardTitle className="text-sm font-medium">
                {standard.replace('_', ' ')}
              </CardTitle>
            </div>
            <Badge variant="outline" className="text-xs">
              {STANDARD_LABELS[standard]}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Equipamentos:</span>
                <span className="font-medium">{stats.equipmentByStandard[standard] || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Críticos:</span>
                <span className="font-medium text-red-600">
                  {stats.criticalEquipmentByStandard[standard] || 0}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Em atraso:</span>
                <span className="font-medium text-orange-600">
                  {stats.overdueByStandard[standard] || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
