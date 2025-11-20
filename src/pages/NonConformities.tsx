import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  PlusCircle, 
  Filter, 
  ArrowLeft, 
  CircleCheck, 
  AlertCircle, 
  Clock, 
  ChevronDown, 
  ChevronUp,
  Settings,
  Trash2,
  AlertOctagon
} from "lucide-react";
import { useNonConformities } from "@/hooks/useNonConformities";
import { useAuth } from "@/providers/AuthProvider";
import { NonConformityDialog } from "@/components/non-conformity/NonConformityDialog";
import { NonConformityDetailsDialog } from "@/components/non-conformity/NonConformityDetailsDialog";
import { NonConformityCharts } from "@/components/non-conformity/NonConformityCharts";
import { OriginsManager } from "@/components/non-conformity/OriginsManager";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { NonConformityStatus } from "@/types/non-conformity";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Pencil } from "lucide-react";
import { usePermissions } from "@/hooks/usePermissions";

export const NonConformities = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<NonConformityStatus | "all">("Aberta");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedNonConformityId, setSelectedNonConformityId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [showOriginManager, setShowOriginManager] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [nonConformityToDelete, setNonConformityToDelete] = useState<string | null>(null);
  const [initialTab, setInitialTab] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  
  const { 
    nonConformities, 
    statistics, 
    isLoading: isDataLoading, 
    origins, 
    deleteNonConformity 
  } = useNonConformities();
  const { hasFullAccess } = usePermissions();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ncId = params.get('id');
    const tab = params.get('tab');
    
    if (ncId) {
      console.log(`URL parameters detected - ID: ${ncId}, Tab: ${tab || 'none'}`);
      
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
      
      setSelectedNonConformityId(ncId);
      setInitialTab(tab || undefined);
      setIsDialogOpen(true);
    }
  }, [location.search]);

  const filteredItems = nonConformities?.filter(item => {
    if (statusFilter !== "all" && item.status !== statusFilter) {
      return false;
    }
    
    if (searchTerm && !item.code.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !item.description.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    
    return true;
  });
  
  const getStatusBadge = (status: NonConformityStatus) => {
    switch (status) {
      case "Aberta":
        return <Badge className="bg-blue-100 text-blue-800">Aberta</Badge>;
      case "Encerrada":
        return <Badge className="bg-green-100 text-green-800">Encerrada</Badge>;
      case "Cancelada":
        return <Badge className="bg-red-100 text-red-800">Cancelada</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  const getStageText = (stage: number) => {
    switch (stage) {
      case 1: return "Identificação";
      case 2: return "Ação Imediata";
      case 3: return "Análise de Causa";
      case 4: return "Ação Corretiva";
      case 5: return "Avaliação de Eficácia";
      default: return `Etapa ${stage}`;
    }
  };

  const isUserResponsibleForAction = (item: any) => {
    if (!session?.user_id) return false;
    
    return (
      item.immediate_action_responsible === session.user_id ||
      item.cause_analysis_responsible === session.user_id ||
      item.corrective_action_responsible === session.user_id ||
      item.effectiveness_evaluation_responsible === session.user_id
    );
  };

  const getUserResponsibilityType = (item: any) => {
    if (!session?.user_id) return null;
    
    if (item.immediate_action_responsible === session.user_id) {
      return { text: "AÇÃO IMEDIATA", tab: "immediate-action" };
    }
    if (item.cause_analysis_responsible === session.user_id) {
      return { text: "ANÁLISE DE CAUSA", tab: "cause-analysis" };
    }
    if (item.corrective_action_responsible === session.user_id) {
      return { text: "AÇÃO CORRETIVA", tab: "corrective-action" };
    }
    if (item.effectiveness_evaluation_responsible === session.user_id) {
      return { text: "AVALIAÇÃO DE EFICÁCIA", tab: "effectiveness" };
    }
    
    return null;
  };

  const handleOpenNonConformity = (id: string, initialTabValue?: string) => {
    setIsLoading(true);
    
    if (isDialogOpen || isDetailsOpen) {
      setIsDialogOpen(false);
      setIsDetailsOpen(false);
      setSelectedNonConformityId(null);
      setInitialTab(undefined);
      
      setTimeout(() => {
        setSelectedNonConformityId(id);
        setInitialTab(initialTabValue);
        if (initialTabValue === undefined) {
          setIsDetailsOpen(true);
        } else {
          setIsDialogOpen(true);
        }
        
        setTimeout(() => {
          setIsLoading(false);
        }, 300);
      }, 300);
    } else {
      setSelectedNonConformityId(id);
      setInitialTab(initialTabValue);
      if (initialTabValue === undefined) {
        setIsDetailsOpen(true);
      } else {
        setIsDialogOpen(true);
      }
      
      setTimeout(() => {
        setIsLoading(false);
      }, 300);
    }
  };

  const handleCreateNonConformity = () => {
    if (!origins || origins.length === 0) {
      setShowOriginManager(true);
      // Prosseguir abrindo o fluxo para permitir preenchimento e orientar criação de origem
    }
    
    setIsLoading(true);
    
    if (isDialogOpen) {
      setIsDialogOpen(false);
      setSelectedNonConformityId(null);
      setInitialTab(undefined);
      
      setTimeout(() => {
        setIsDialogOpen(true);
        setIsLoading(false);
      }, 300);
    } else {
      setSelectedNonConformityId(null);
      setInitialTab(undefined);
      setIsDialogOpen(true);
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNonConformityToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!nonConformityToDelete) return;

    try {
      await deleteNonConformity.mutateAsync(nonConformityToDelete);
      setDeleteDialogOpen(false);
      setNonConformityToDelete(null);
      toast.success("Não conformidade excluída com sucesso");
    } catch (error) {
      console.error("Error deleting non-conformity:", error);
      toast.error("Erro ao excluir não conformidade");
    }
  };

  const handleDialogClose = (open: boolean) => {
    if (!open) {
      setTimeout(() => {
        setSelectedNonConformityId(null);
        setInitialTab(undefined);
      }, 300);
    }
    setIsDialogOpen(open);
  };

  const handleDetailsClose = (open: boolean) => {
    if (!open) {
      setTimeout(() => {
        setSelectedNonConformityId(null);
        setInitialTab(undefined);
      }, 300);
    }
    setIsDetailsOpen(open);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => navigate("/dashboard")}
            title="Voltar para o Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Gestão de Não Conformidades</h1>
            <p className="text-muted-foreground">
              Gerencie e acompanhe todas as não conformidades
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setShowOriginManager(!showOriginManager)}
            title="Gerenciar Origens"
          >
            <Settings className="h-4 w-4" />
          </Button>
          <Button 
            onClick={handleCreateNonConformity}
            disabled={isLoading || isDataLoading}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Não Conformidade
          </Button>
        </div>
      </div>

      {showOriginManager && (
        <div className="my-4">
          <OriginsManager onNewOriginSuccess={() => setShowOriginManager(false)} />
        </div>
      )}

      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Total</p>
                <p className="text-2xl font-bold">{statistics.total}</p>
              </div>
              <div className="rounded-full bg-gray-100 p-2">
                <AlertCircle className="h-5 w-5 text-gray-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Abertas</p>
                <p className="text-2xl font-bold">{statistics.open}</p>
              </div>
              <div className="rounded-full bg-blue-100 p-2">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Encerradas</p>
                <p className="text-2xl font-bold">{statistics.closed}</p>
              </div>
              <div className="rounded-full bg-green-100 p-2">
                <CircleCheck className="h-5 w-5 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <p className="text-muted-foreground text-sm">Canceladas</p>
                <p className="text-2xl font-bold">{statistics.cancelled}</p>
              </div>
              <div className="rounded-full bg-red-100 p-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <Input
            placeholder="Pesquisar por código ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex flex-col md:flex-row gap-4">
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as NonConformityStatus | "all")}
          >
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="Aberta">Abertas</SelectItem>
              <SelectItem value="Encerrada">Encerradas</SelectItem>
              <SelectItem value="Cancelada">Canceladas</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="w-full md:w-auto"
          >
            <Filter className="mr-2 h-4 w-4" />
            {showFilters ? "Ocultar filtros" : "Mais filtros"}
            {showFilters ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
          </Button>
        </div>
      </div>

      {statistics && (
        <NonConformityCharts statistics={statistics} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Não Conformidades</CardTitle>
          <CardDescription>
            Lista de não conformidades
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isDataLoading ? (
            <div className="text-center py-8">Carregando...</div>
          ) : filteredItems?.length === 0 ? (
            <div className="text-center py-8">
              Nenhuma não conformidade encontrada com os filtros atuais.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Etapa</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Emissão</TableHead>
                    <TableHead>Prazo</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems?.map((item) => {
                    const responsibility = getUserResponsibilityType(item);
                    return (
                      <TableRow 
                        key={item.id}
                        className={`cursor-pointer hover:bg-muted/50 ${responsibility ? 'bg-amber-50' : ''}`}
                        onClick={() => !isLoading && handleOpenNonConformity(item.id, responsibility?.tab)}
                      >
                        <TableCell>
                          <div className="flex flex-col">
                            <span>{item.code}</span>
                            {responsibility && (
                              <Badge className="mt-1 bg-amber-200 text-amber-800 text-xs">
                                {responsibility.text}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{item.description}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {isUserResponsibleForAction(item) && (
                              <AlertOctagon className="h-4 w-4 text-amber-500" />
                            )}
                            <span>{getStageText(item.current_stage)}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(item.status)}</TableCell>
                        <TableCell>
                          {format(new Date(item.emission_date), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell>
                          {format(new Date(item.due_date), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                  <span className="sr-only">Ações</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Ações</DropdownMenuLabel>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleOpenNonConformity(item.id, undefined); }}>
                                  <Eye className="h-4 w-4 mr-2" /> Detalhes
                                </DropdownMenuItem>
                                <DropdownMenuItem disabled={!((session?.user_id && item.created_by === session.user_id) || hasFullAccess)} onClick={(e) => { e.stopPropagation(); handleOpenNonConformity(item.id, 'identification'); }}>
                                  <Pencil className="h-4 w-4 mr-2" /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={(e) => handleDeleteClick(item.id, e)} className="text-red-600">
                                  <Trash2 className="h-4 w-4 mr-2" /> Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {(isDialogOpen || selectedNonConformityId) && (
        <NonConformityDialog
          open={isDialogOpen}
          onOpenChange={handleDialogClose}
          nonConformityId={selectedNonConformityId}
          initialTab={initialTab}
        />
      )}

      {(isDetailsOpen || selectedNonConformityId) && (
        <NonConformityDetailsDialog
          open={isDetailsOpen}
          onOpenChange={handleDetailsClose}
          nonConformityId={selectedNonConformityId}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta não conformidade? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default NonConformities;
