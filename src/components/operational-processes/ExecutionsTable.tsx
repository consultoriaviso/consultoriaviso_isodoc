import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Edit } from "lucide-react";
import { ProcessExecution, ExecutionStatus } from "@/types/operational-processes";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export interface ExecutionsTableProps {
  executions: ProcessExecution[];
  isLoading?: boolean; // Added isLoading prop
  onView: (id: string) => void;
  onUpdate: (id: string) => void;
}

export function ExecutionsTable({ executions, isLoading = false, onView, onUpdate }: ExecutionsTableProps) {
  const getStatusBadge = (status: ExecutionStatus) => {
    const statusConfig = {
      "planned": { variant: "outline", label: "Planejada" },
      "in_progress": { variant: "default", label: "Em Andamento" },
      "completed": { variant: "success", label: "Concluída" },
      "cancelled": { variant: "destructive", label: "Cancelada" },
      "delayed": { variant: "destructive", label: "Atrasada" },
      "failed": { variant: "destructive", label: "Falhada" }
    };
    
    const config = statusConfig[status] || { variant: "outline", label: status };
    
    return (
      <Badge variant={config.variant as any}>{config.label}</Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando execuções...</p>
        </div>
      </div>
    );
  }

  if (executions.length === 0) {
    return (
      <div className="text-center p-8 border rounded-md bg-muted/10">
        <p className="text-muted-foreground">Nenhuma execução encontrada</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Processo</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Responsável</TableHead>
          <TableHead>Data Planejada</TableHead>
          <TableHead>Data Execução</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {executions.map((execution) => (
          <TableRow key={execution.id}>
            <TableCell className="font-medium">
              {execution.processName}
            </TableCell>
            <TableCell>
              {getStatusBadge(execution.status)}
            </TableCell>
            <TableCell>
              {typeof execution.responsible === 'string' 
                ? execution.responsible 
                : execution.responsible?.name || "Não especificado"}
            </TableCell>
            <TableCell>
              {execution.plannedStartDate && formatDate(execution.plannedStartDate)}
            </TableCell>
            <TableCell>
              {execution.startDate && formatDate(execution.startDate)}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="icon" onClick={() => onView(execution.id)}>
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onUpdate(execution.id)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
