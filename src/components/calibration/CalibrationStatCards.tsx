
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, AlertTriangle, Settings, CheckCircle, XCircle } from "lucide-react";
import { CalibrationStats, ISOStandard, STANDARD_LABELS } from "@/types/calibration";

interface CalibrationStatCardsProps {
  stats?: CalibrationStats;
  isLoading: boolean;
}

export function CalibrationStatCards({ stats, isLoading }: CalibrationStatCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const getStandardColor = (standard: ISOStandard) => {
    switch (standard) {
      case 'ISO_9001': return 'bg-blue-100 text-blue-800';
      case 'ISO_14001': return 'bg-green-100 text-green-800';
      case 'ISO_45001': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Equipamentos</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalEquipment || 0}</div>
            <p className="text-xs text-muted-foreground">
              Equipamentos cadastrados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Calibrados</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats?.calibratedEquipment || 0}</div>
            <p className="text-xs text-muted-foreground">
              Em conformidade
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats?.pendingCalibration || 0}</div>
            <p className="text-xs text-muted-foreground">
              Aguardando calibração
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencidos</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats?.lateCalibration || 0}</div>
            <p className="text-xs text-muted-foreground">
              Calibração vencida
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próximo Mês</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats?.nextMonthCalibrations || 0}</div>
            <p className="text-xs text-muted-foreground">
              Calibrações programadas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Stats by Standard */}
      {stats?.equipmentByStandard && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.keys(stats.equipmentByStandard) as ISOStandard[]).map((standard) => (
            <Card key={standard}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">
                    <Badge className={getStandardColor(standard)}>
                      {standard.replace('_', ' ')}
                    </Badge>
                  </CardTitle>
                </div>
                <p className="text-xs text-muted-foreground">
                  {STANDARD_LABELS[standard]}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total de Equipamentos</span>
                    <span className="font-bold">{stats.equipmentByStandard[standard] || 0}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-orange-600">Equipamentos Críticos</span>
                    <span className="font-bold text-orange-600">
                      {stats.criticalEquipmentByStandard?.[standard] || 0}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-red-600">Vencidos</span>
                    <span className="font-bold text-red-600">
                      {stats.overdueByStandard?.[standard] || 0}
                    </span>
                  </div>
                  
                  {stats.equipmentByStandard[standard] > 0 && (
                    <div className="mt-2 pt-2 border-t">
                      <div className="flex justify-between text-xs">
                        <span>Conformidade</span>
                        <span className="font-medium">
                          {Math.round(
                            ((stats.equipmentByStandard[standard] - (stats.overdueByStandard?.[standard] || 0)) / 
                             stats.equipmentByStandard[standard]) * 100
                          )}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{
                            width: `${Math.round(
                              ((stats.equipmentByStandard[standard] - (stats.overdueByStandard?.[standard] || 0)) / 
                               stats.equipmentByStandard[standard]) * 100
                            )}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
