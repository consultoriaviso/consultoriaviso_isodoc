
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Eye, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Indicator, IndicatorFrequency } from "@/types/indicator";
import { IndicatorViewDialog } from "./IndicatorViewDialog";
import { IndicatorDeleteDialog } from "./IndicatorDeleteDialog";
import { useIndicators } from "@/hooks/useIndicators";

interface IndicatorsListProps {
  onOpenDialog?: (indicator?: Indicator) => void;
}

export const IndicatorsList = ({ onOpenDialog }: IndicatorsListProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndicator, setSelectedIndicator] = useState<Indicator | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  const { loading, deleteIndicator } = useIndicators();

  // Dados mockados para o exemplo
  const indicators: Indicator[] = [
    {
      id: "1",
      name: "Taxa de Conformidade",
      description: "Percentual de itens conformes em relação ao total",
      process: "Gestão da Qualidade",
      target: 95,
      unit: "percentage",
      frequency: "monthly",
      dataSource: "audit",
      responsibleId: "João Silva",
      startDate: "2023-01-01",
      endDate: "2023-12-31",
      currentValue: 85,
      status: "alerta",
      lastUpdatedAt: "2023-06-15T10:30:00Z",
      createdAt: "2023-01-01T08:00:00Z",
      applicableStandards: ["ISO_9001"],
      indicatorType: "process",
      regulatoryRequirement: false,
    },
    {
      id: "2",
      name: "NCs Resolvidas no Prazo",
      description: "Percentual de não conformidades resolvidas dentro do prazo",
      process: "Tratamento de NCs",
      target: 90,
      unit: "percentage",
      frequency: "monthly",
      dataSource: "non-conformity",
      responsibleId: "Maria Santos",
      startDate: "2023-01-01",
      endDate: "2023-12-31",
      currentValue: 92,
      status: "conforme",
      lastUpdatedAt: "2023-06-10T14:45:00Z",
      createdAt: "2023-01-01T09:15:00Z",
      applicableStandards: ["ISO_9001"],
      indicatorType: "outcome",
      regulatoryRequirement: true,
    },
    {
      id: "3",
      name: "Consumo de Energia",
      description: "Consumo mensal de energia elétrica",
      process: "Gestão Ambiental",
      target: 1500,
      unit: "kwh",
      frequency: "monthly",
      dataSource: "sensor",
      responsibleId: "Carlos Oliveira",
      startDate: "2023-01-01",
      endDate: "2023-12-31",
      currentValue: 1650,
      status: "nao_conforme",
      lastUpdatedAt: "2023-06-01T11:20:00Z",
      createdAt: "2023-01-01T10:30:00Z",
      applicableStandards: ["ISO_14001"],
      indicatorType: "lagging",
      regulatoryRequirement: false,
      environmentalAspect: "Consumo de energia elétrica",
    },
  ];

  const filteredIndicators = indicators.filter(
    (indicator) =>
      indicator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      indicator.process.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFrequencyText = (frequency: IndicatorFrequency): string => {
    switch (frequency) {
      case "daily":
        return "Diária";
      case "weekly":
        return "Semanal";
      case "monthly":
        return "Mensal";
      case "quarterly":
        return "Trimestral";
      case "yearly":
        return "Anual";
      default:
        return "";
    }
  };

  const handleView = (indicator: Indicator) => {
    setSelectedIndicator(indicator);
    setViewDialogOpen(true);
  };

  const handleEdit = (indicator: Indicator) => {
    if (onOpenDialog) {
      onOpenDialog(indicator);
    }
  };

  const handleDeleteClick = (indicator: Indicator) => {
    setSelectedIndicator(indicator);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (selectedIndicator) {
      const success = await deleteIndicator(selectedIndicator.id);
      if (success) {
        setDeleteDialogOpen(false);
        setSelectedIndicator(null);
        // Em uma implementação real, você refetcharia os dados aqui
      }
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-2 items-center">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Buscar indicador..."
                className="pl-8 w-[250px] md:w-[300px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Processo</TableHead>
                <TableHead>Meta</TableHead>
                <TableHead>Valor Atual</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Frequência</TableHead>
                <TableHead>Última Atualização</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredIndicators.map((indicator) => (
                <TableRow key={indicator.id}>
                  <TableCell className="font-medium">{indicator.name}</TableCell>
                  <TableCell>{indicator.process}</TableCell>
                  <TableCell>
                    {indicator.target}
                    {indicator.unit === "percentage" ? "%" : ""}
                  </TableCell>
                  <TableCell>
                    {indicator.currentValue}
                    {indicator.unit === "percentage" ? "%" : ""}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        indicator.status === "conforme"
                          ? "default"
                          : indicator.status === "alerta"
                          ? "outline"
                          : "destructive"
                      }
                    >
                      {indicator.status === "conforme"
                        ? "Conforme"
                        : indicator.status === "alerta"
                        ? "Alerta"
                        : "Não Conforme"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {getFrequencyText(indicator.frequency)}
                  </TableCell>
                  <TableCell>
                    {indicator.lastUpdatedAt && new Date(indicator.lastUpdatedAt).toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleView(indicator)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Visualizar detalhes</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(indicator)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Editar indicador</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDeleteClick(indicator)}
                            disabled={loading}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Excluir indicador</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Dialogs */}
        <IndicatorViewDialog
          open={viewDialogOpen}
          onClose={() => setViewDialogOpen(false)}
          indicator={selectedIndicator}
        />

        <IndicatorDeleteDialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          onConfirm={handleDeleteConfirm}
          indicator={selectedIndicator}
          loading={loading}
        />
      </div>
    </TooltipProvider>
  );
};
