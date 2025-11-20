
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building2, 
  Users, 
  AlertTriangle, 
  CheckCircle,
  Leaf,
  Shield,
  Star,
  TrendingUp
} from "lucide-react";
import { useMultiStandardSuppliers } from "@/hooks/useMultiStandardSuppliers";
import { SUPPLIER_STANDARD_LABELS, SUPPLIER_CATEGORY_LABELS, ALERT_PRIORITY_COLORS } from "@/types/multi-standard-supplier";

export function SuppliersStats() {
  const { getStatistics, isLoading } = useMultiStandardSuppliers();
  
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-6 w-12 bg-gray-200 rounded animate-pulse mb-1" />
              <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = getStatistics();

  return (
    <div className="space-y-6">
      {/* Cards principais */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Fornecedores</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              Sistema multi-standard
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fornecedores Aprovados</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.byStatus.approved}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? Math.round((stats.byStatus.approved / stats.total) * 100) : 0}% do total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Ativos</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.alerts.total}</div>
            <div className="flex space-x-1 mt-1">
              {stats.alerts.critical > 0 && (
                <Badge className="bg-red-100 text-red-800 text-xs px-1">
                  {stats.alerts.critical} críticos
                </Badge>
              )}
              {stats.alerts.high > 0 && (
                <Badge className="bg-orange-100 text-orange-800 text-xs px-1">
                  {stats.alerts.high} altos
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sistemas Integrados</CardTitle>
            <Star className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.byStandard.integrated}</div>
            <p className="text-xs text-muted-foreground">
              Múltiplas normas ISO
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detalhamento por abas */}
      <Tabs defaultValue="standards" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="standards">Por Norma</TabsTrigger>
          <TabsTrigger value="categories">Por Categoria</TabsTrigger>
          <TabsTrigger value="criticality">Por Criticidade</TabsTrigger>
          <TabsTrigger value="status">Por Status</TabsTrigger>
        </TabsList>

        <TabsContent value="standards" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ISO 9001 - Qualidade</CardTitle>
                <div className="h-3 w-3 rounded-full bg-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byStandard.iso9001}</div>
                <p className="text-xs text-muted-foreground">
                  Sistema de Gestão da Qualidade
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ISO 14001 - Ambiental</CardTitle>
                <Leaf className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byStandard.iso14001}</div>
                <p className="text-xs text-muted-foreground">
                  Sistema de Gestão Ambiental
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ISO 45001 - SSO</CardTitle>
                <Shield className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byStandard.iso45001}</div>
                <p className="text-xs text-muted-foreground">
                  Segurança e Saúde Ocupacional
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Object.entries(stats.byCategory).map(([category, count]) => (
              <Card key={category}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    {SUPPLIER_CATEGORY_LABELS[category as keyof typeof SUPPLIER_CATEGORY_LABELS]}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{count}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.total > 0 ? Math.round((count / stats.total) * 100) : 0}% do total
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="criticality" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Criticidade Baixa</CardTitle>
                  <Badge className="bg-green-100 text-green-800">Baixa</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byCriticality.low}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Criticidade Média</CardTitle>
                  <Badge className="bg-yellow-100 text-yellow-800">Média</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byCriticality.medium}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Criticidade Alta</CardTitle>
                  <Badge className="bg-orange-100 text-orange-800">Alta</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byCriticality.high}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">Criticidade Crítica</CardTitle>
                  <Badge className="bg-red-100 text-red-800">Crítica</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.byCriticality.critical}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="status" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {Object.entries(stats.byStatus).map(([status, count]) => {
              const getStatusInfo = (status: string) => {
                switch (status) {
                  case 'approved': return { label: 'Aprovados', color: 'bg-green-100 text-green-800', icon: CheckCircle };
                  case 'underEvaluation': return { label: 'Em Avaliação', color: 'bg-blue-100 text-blue-800', icon: Users };
                  case 'conditional': return { label: 'Condicionais', color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle };
                  case 'rejected': return { label: 'Rejeitados', color: 'bg-red-100 text-red-800', icon: AlertTriangle };
                  case 'suspended': return { label: 'Suspensos', color: 'bg-orange-100 text-orange-800', icon: AlertTriangle };
                  default: return { label: status, color: 'bg-gray-100 text-gray-800', icon: Building2 };
                }
              };

              const statusInfo = getStatusInfo(status);
              const Icon = statusInfo.icon;

              return (
                <Card key={status}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{statusInfo.label}</CardTitle>
                      <Icon className="h-4 w-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{count}</div>
                    <Badge className={statusInfo.color}>
                      {stats.total > 0 ? Math.round((count / stats.total) * 100) : 0}%
                    </Badge>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
