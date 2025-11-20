
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { 
  PlusCircle, 
  Award, 
  TreePine, 
  Shield, 
  TrendingUp, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Search,
  Filter
} from "lucide-react";
import { useMultiStandardChangeManagement } from "@/hooks/useMultiStandardChangeManagement";
import { MultiStandardChangeDialog } from "./MultiStandardChangeDialog";
import { ChangeStandard } from "@/types/multi-standard-change";

const STATUS_COLORS = {
  Draft: "bg-gray-100 text-gray-800",
  Pending: "bg-yellow-100 text-yellow-800",
  InProgress: "bg-blue-100 text-blue-800",
  Approved: "bg-green-100 text-green-800",
  Implemented: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-red-100 text-red-800"
};

const STANDARD_INFO = {
  ISO_9001: { icon: Award, color: "text-blue-600", bg: "bg-blue-50", label: "ISO 9001" },
  ISO_14001: { icon: TreePine, color: "text-green-600", bg: "bg-green-50", label: "ISO 14001" },
  ISO_45001: { icon: Shield, color: "text-orange-600", bg: "bg-orange-50", label: "ISO 45001" }
};

export function MultiStandardDashboard() {
  const [selectedChangeId, setSelectedChangeId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterStandard, setFilterStandard] = useState<ChangeStandard | 'all'>('all');
  
  const { 
    changeRequests, 
    getStatistics, 
    filters, 
    setFilters, 
    isLoading 
  } = useMultiStandardChangeManagement();

  const stats = getStatistics();

  const handleCreateChange = () => {
    setSelectedChangeId(null);
    setDialogOpen(true);
  };

  const handleEditChange = (id: string) => {
    setSelectedChangeId(id);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedChangeId(null);
  };

  const filteredChangeRequests = filterStandard === 'all' 
    ? changeRequests 
    : changeRequests.filter(cr => cr.applicable_standards.includes(filterStandard));

  // Render even while loading to avoid blocking the page; child components show skeletons

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={handleCreateChange} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" />
          Nova Mudança
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Mudanças</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.byStatus.pending}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aprovadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.byStatus.approved}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Implementadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{stats.byStatus.implemented}</div>
          </CardContent>
        </Card>
      </div>

      {/* Standards Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(STANDARD_INFO).map(([standard, info]) => (
          <Card key={standard} className={info.bg}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{info.label}</CardTitle>
              <info.icon className={`h-5 w-5 ${info.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${info.color}`}>
                {stats.byStandard[standard.toLowerCase() as keyof typeof stats.byStandard]}
              </div>
              <p className="text-xs text-muted-foreground">mudanças relacionadas</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros e Pesquisa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar mudanças..."
                  value={filters.searchTerm || ''}
                  onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                  className="pl-9"
                />
              </div>
            </div>
            
            <Select value={filterStandard} onValueChange={(value) => setFilterStandard(value as any)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por norma" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as normas</SelectItem>
                <SelectItem value="ISO_9001">ISO 9001</SelectItem>
                <SelectItem value="ISO_14001">ISO 14001</SelectItem>
                <SelectItem value="ISO_45001">ISO 45001</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={filters.status || 'all'} onValueChange={(value) => setFilters({ ...filters, status: value === 'all' ? undefined : value })}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="Draft">Rascunho</SelectItem>
                <SelectItem value="Pending">Pendente</SelectItem>
                <SelectItem value="Approved">Aprovada</SelectItem>
                <SelectItem value="Implemented">Implementada</SelectItem>
                <SelectItem value="Rejected">Rejeitada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Changes List */}
      <Card>
        <CardHeader>
          <CardTitle>Solicitações de Mudança</CardTitle>
          <CardDescription>
            {filteredChangeRequests.length} mudança(s) encontrada(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredChangeRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma mudança encontrada
              </div>
            ) : (
              filteredChangeRequests.map((change) => (
                <div
                  key={change.id}
                  className="border rounded-lg p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => handleEditChange(change.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{change.code}</span>
                      <Badge className={STATUS_COLORS[change.status]}>
                        {change.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(change.created_date).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  
                  <h3 className="font-medium mb-2">{change.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {change.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      {change.applicable_standards.map(standard => {
                        const info = STANDARD_INFO[standard];
                        return (
                          <Badge key={standard} variant="outline" className="text-xs">
                            <info.icon className={`h-3 w-3 mr-1 ${info.color}`} />
                            {info.label}
                          </Badge>
                        );
                      })}
                    </div>
                    
                    <div className="text-sm text-muted-foreground">
                      {change.proposer_name}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialog */}
      <MultiStandardChangeDialog
        changeId={selectedChangeId}
        isOpen={dialogOpen}
        onClose={handleCloseDialog}
      />
    </div>
  );
}
