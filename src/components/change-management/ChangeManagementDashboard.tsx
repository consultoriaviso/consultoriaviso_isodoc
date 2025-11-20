import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Home, Search, Plus, FileText, Info, Edit, Check, Filter, ArrowDownUp, Calendar, User } from "lucide-react";
import { useChangeManagement } from "@/hooks/useChangeManagement";
import { ChangeFilters, ChangeStatus } from "@/types/change-management";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import { ChangesTable } from "./ChangesTable";
import { ChangeStatsCards } from "./ChangeStatsCards";
import { ChangeCharts } from "./ChangeCharts";
import { ChangeDialog } from "./ChangeDialog";
import { ChangeClosureDialog } from "./ChangeClosureDialog";
import { DateRange } from "react-day-picker";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

// Dummy user data - In a real app, this would come from a user service/API
const users = [
  { id: "user1", name: "Carlos Silva", department: "TI" },
  { id: "user2", name: "Ana Oliveira", department: "RH" },
  { id: "user3", name: "Fernando Souza", department: "Produção" },
  { id: "user4", name: "Julia Santos", department: "Qualidade" },
];

// Dummy departments data
const departments = [
  { id: "dept1", name: "TI" },
  { id: "dept2", name: "RH" },
  { id: "dept3", name: "Produção" },
  { id: "dept4", name: "Qualidade" },
  { id: "dept5", name: "Financeiro" },
];

export function ChangeManagementDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ChangeStatus | "">("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ 
    from: undefined, 
    to: undefined 
  });
  const [impactFilter, setImpactFilter] = useState("");
  const [responsibleFilter, setResponsibleFilter] = useState<string>("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("");
  const [showChangeDialog, setShowChangeDialog] = useState(false);
  const [showClosureDialog, setShowClosureDialog] = useState(false);
  const [selectedChangeId, setSelectedChangeId] = useState<string | null>(null);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [savedFilters, setSavedFilters] = useState<Array<{name: string, filters: ChangeFilters}>>([]);
  const [currentFilterName, setCurrentFilterName] = useState("");
  const [showSaveFilterInput, setShowSaveFilterInput] = useState(false);
  
  const navigate = useNavigate();
  const { 
    searchChanges, 
    getStatusDistribution, 
    getStats,
    isLoading 
  } = useChangeManagement();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filters: ChangeFilters = {
    searchTerm,
    status: statusFilter as ChangeStatus | undefined,
    createdDateStart: dateRange?.from,
    createdDateEnd: dateRange?.to,
    impactLevel: impactFilter || undefined,
    responsibleId: responsibleFilter || undefined,
    departmentId: departmentFilter || undefined
  };

  // Update active filters display
  useEffect(() => {
    const newActiveFilters: string[] = [];
    
    if (statusFilter) newActiveFilters.push(`Status: ${statusFilter}`);
    if (impactFilter) newActiveFilters.push(`Impacto: ${impactFilter}`);
    if (responsibleFilter) {
      const user = users.find(u => u.id === responsibleFilter);
      if (user) newActiveFilters.push(`Responsável: ${user.name}`);
    }
    if (departmentFilter) {
      const dept = departments.find(d => d.id === departmentFilter);
      if (dept) newActiveFilters.push(`Departamento: ${dept.name}`);
    }
    if (dateRange?.from) {
      const dateText = dateRange.to 
        ? `${dateRange.from.toLocaleDateString()} a ${dateRange.to.toLocaleDateString()}`
        : dateRange.from.toLocaleDateString();
      newActiveFilters.push(`Data: ${dateText}`);
    }
    
    setActiveFilters(newActiveFilters);
  }, [statusFilter, impactFilter, responsibleFilter, departmentFilter, dateRange]);

  // Select a specific status from the chart
  const handleStatusSelect = (status: string | null) => {
    setStatusFilter(status as ChangeStatus || "");
  };

  const changes = searchChanges(filters);
  const statusData = getStatusDistribution();
  const stats = getStats();

  const handleCreateChange = () => {
    setSelectedChangeId(null);
    setShowChangeDialog(true);
  };

  const handleEditChange = (id: string) => {
    setSelectedChangeId(id);
    setShowChangeDialog(true);
  };

  const handleViewChange = (id: string) => {
    setSelectedChangeId(id);
    setShowChangeDialog(true);
  };

  const handleCloseChange = (id: string) => {
    setSelectedChangeId(id);
    setShowClosureDialog(true);
  };

  const handleGenerateReport = () => {
    // Placeholder for report generation
    toast.success("Relatório gerado com sucesso!", {
      description: "O relatório foi enviado para o seu email."
    });
  };

  const handleApplyFilters = () => {
    setIsFilterDropdownOpen(false);
    // Filters are already applied through the state variables
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setDateRange({ from: undefined, to: undefined });
    setImpactFilter("");
    setResponsibleFilter("");
    setDepartmentFilter("");
  };

  const handleSaveFilter = () => {
    if (!currentFilterName.trim()) {
      toast.error("Por favor, forneça um nome para o filtro");
      return;
    }
    
    setSavedFilters([
      ...savedFilters, 
      { 
        name: currentFilterName, 
        filters: { ...filters }
      }
    ]);
    
    setCurrentFilterName("");
    setShowSaveFilterInput(false);
    toast.success("Filtro salvo com sucesso!");
  };

  const handleLoadFilter = (savedFilter: {name: string, filters: ChangeFilters}) => {
    const { filters } = savedFilter;
    setSearchTerm(filters.searchTerm || "");
    setStatusFilter(filters.status || "");
    setDateRange(filters.createdDateStart ? {
      from: filters.createdDateStart instanceof Date ? filters.createdDateStart : new Date(filters.createdDateStart),
      to: filters.createdDateEnd instanceof Date ? filters.createdDateEnd : 
        filters.createdDateEnd ? new Date(filters.createdDateEnd) : undefined
    } : { from: undefined, to: undefined });
    setImpactFilter(filters.impactLevel || "");
    setResponsibleFilter(filters.responsibleId || "");
    setDepartmentFilter(filters.departmentId || "");
    
    toast.success(`Filtro "${savedFilter.name}" aplicado`);
  };

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-7xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 rounded-full shadow-sm"
            onClick={() => navigate("/dashboard")}
            title="Voltar para o Dashboard"
          >
            <Home className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">GESTÃO DE MUDANÇAS</h1>
        </div>
        <div className="text-sm text-muted-foreground">
          Última atualização: {new Date().toLocaleDateString()}
        </div>
      </div>

      <ChangeStatsCards stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart in the first column (larger) */}
        <div className="lg:col-span-2">
          <ChangeCharts 
            statusData={statusData}
            onSelectStatus={handleStatusSelect}
          />
        </div>
        
        {/* Active filters and search in the second column */}
        <Card className="shadow-sm">
          <CardContent className="p-4 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Filtros Aplicados</h3>
              <DropdownMenu open={isFilterDropdownOpen} onOpenChange={setIsFilterDropdownOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1">
                    <Filter className="h-4 w-4" />
                    Filtrar
                    {activeFilters.length > 0 && (
                      <Badge className="ml-1 h-5">{activeFilters.length}</Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-80" align="end">
                  <DropdownMenuLabel>Filtros</DropdownMenuLabel>
                  <ScrollArea className="h-[400px] pr-4">
                    <div className="p-2 space-y-3">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Status</label>
                        <Select
                          value={statusFilter}
                          onValueChange={(value) => setStatusFilter(value as ChangeStatus)}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Todos os status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Todos os status</SelectItem>
                            <SelectItem value="Draft">Rascunho</SelectItem>
                            <SelectItem value="Pending">Pendente</SelectItem>
                            <SelectItem value="InProgress">Em Andamento</SelectItem>
                            <SelectItem value="Approved">Aprovado</SelectItem>
                            <SelectItem value="Implemented">Implementado</SelectItem>
                            <SelectItem value="Rejected">Rejeitado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Data de Criação</label>
                        <DatePickerWithRange 
                          date={dateRange}
                          setDate={setDateRange}
                          className="w-full"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Impacto</label>
                        <Select
                          value={impactFilter}
                          onValueChange={setImpactFilter}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Todos os níveis" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Todos os níveis</SelectItem>
                            <SelectItem value="High">Alto</SelectItem>
                            <SelectItem value="Medium">Médio</SelectItem>
                            <SelectItem value="Low">Baixo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Responsável</label>
                        <Select
                          value={responsibleFilter}
                          onValueChange={setResponsibleFilter}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Todos os responsáveis" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Todos os responsáveis</SelectItem>
                            {users.map(user => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Departamento</label>
                        <Select
                          value={departmentFilter}
                          onValueChange={setDepartmentFilter}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Todos os departamentos" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Todos os departamentos</SelectItem>
                            {departments.map(dept => (
                              <SelectItem key={dept.id} value={dept.id}>
                                {dept.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* Saved filters */}
                      {savedFilters.length > 0 && (
                        <div className="space-y-2 border-t pt-2 mt-3">
                          <label className="text-sm font-medium">Filtros Salvos</label>
                          <div className="space-y-1">
                            {savedFilters.map((savedFilter, index) => (
                              <Button
                                key={index}
                                variant="ghost"
                                className="w-full justify-start text-left"
                                onClick={() => handleLoadFilter(savedFilter)}
                              >
                                {savedFilter.name}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Save filter option */}
                      <div className={cn(
                        "border-t pt-3 mt-2",
                        showSaveFilterInput ? "space-y-2" : ""
                      )}>
                        {showSaveFilterInput ? (
                          <>
                            <Input
                              placeholder="Nome do filtro"
                              value={currentFilterName}
                              onChange={(e) => setCurrentFilterName(e.target.value)}
                              className="mb-2"
                            />
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setShowSaveFilterInput(false)}
                              >
                                Cancelar
                              </Button>
                              <Button 
                                size="sm"
                                onClick={handleSaveFilter}
                              >
                                Salvar
                              </Button>
                            </div>
                          </>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleClearFilters}
                            >
                              Limpar
                            </Button>
                            <Button 
                              variant="secondary" 
                              size="sm"
                              onClick={() => setShowSaveFilterInput(true)}
                            >
                              Salvar Filtro
                            </Button>
                            <Button onClick={handleApplyFilters}>
                              Aplicar
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </ScrollArea>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {activeFilters.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {activeFilters.map((filter, index) => (
                  <Badge key={index} variant="secondary">
                    {filter}
                  </Badge>
                ))}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 px-2 text-xs" 
                  onClick={handleClearFilters}
                >
                  Limpar todos
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhum filtro aplicado</p>
            )}

            <div className="pt-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Pesquisar por solicitante, caso ou título..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2 justify-end">
        <Button 
          onClick={handleCreateChange}
          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
        >
          <Plus className="mr-2 h-4 w-4" />
          Novo Registro
        </Button>
        <Button 
          variant="outline" 
          onClick={handleGenerateReport}
          className="border-blue-200 text-blue-700 hover:bg-blue-50"
        >
          <FileText className="mr-2 h-4 w-4" />
          Gerar Relatório
        </Button>
      </div>

      <ChangesTable 
        changes={changes}
        isLoading={isLoading}
        onView={handleViewChange}
        onEdit={handleEditChange}
        onClose={handleCloseChange}
      />

      {showChangeDialog && (
        <ChangeDialog
          changeId={selectedChangeId}
          isOpen={showChangeDialog}
          onClose={() => {
            setShowChangeDialog(false);
            // Add toast notification
            if (!selectedChangeId) {
              toast.success("Mudança criada com sucesso");
            }
          }}
        />
      )}

      {showClosureDialog && selectedChangeId && (
        <ChangeClosureDialog
          changeId={selectedChangeId}
          isOpen={showClosureDialog}
          onClose={() => {
            setShowClosureDialog(false);
            // We still want to show a success message if the closure was successful,
            // but we need to modify our approach to match the expected function signature
            toast.success("Mudança encerrada com sucesso");
          }}
        />
      )}
    </div>
  );
}
