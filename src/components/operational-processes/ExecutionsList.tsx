import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ExecutionDialog } from "./ExecutionDialog";
import { ExecutionsTable } from "./ExecutionsTable";
import { ProcessExecution, ExecutionStatus } from "@/types/operational-processes";
import { useOperationalProcesses } from "@/hooks/useOperationalProcesses";

interface ExecutionsListProps {
  executions?: ProcessExecution[];
  processes?: Array<{ id: string; title: string; name: string }>;
  onCreateExecution?: (execution: any) => void;
  onEditExecution?: (execution: any) => void;
  onDeleteExecution?: (id: string) => void;
}

export function ExecutionsList({ 
  executions: propExecutions, 
  processes: propProcesses,
  onCreateExecution: propOnCreateExecution,
  onEditExecution: propOnEditExecution,
  onDeleteExecution: propOnDeleteExecution
}: ExecutionsListProps = {}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedExecution, setSelectedExecution] = useState<ProcessExecution | undefined>();
  
  const { 
    executions: hookExecutions, 
    processes: hookProcesses, 
    createExecution, 
    updateExecution,
    isLoading 
  } = useOperationalProcesses();

  // Map executions to ensure all required fields are present
  const executions = propExecutions || (
    hookExecutions?.map(e => ({
      id: e.id,
      processId: e.process_id || "", // Make sure processId is always set
      process_id: e.process_id || "",
      process_title: e.process_title || "",
      processName: e.process_title || "Processo sem nome", // Ensure processName is always provided
      executed_by: e.executed_by || "",
      responsible: e.executed_by || "Não especificado",
      startDate: e.started_at || "",
      started_at: e.started_at || "",
      endDate: e.completed_at || "",
      completed_at: e.completed_at || "",
      plannedStartDate: e.plannedStartDate || "",
      plannedEndDate: e.plannedEndDate || "",
      status: e.status as ExecutionStatus,
      notes: e.notes || "",
      results: (e as any).results ?? "",
      deviations: (e as any).deviations ?? "",
      createdAt: (e as any).createdAt || e.started_at || e.completed_at || new Date().toISOString(),
    })) as ProcessExecution[]
  ) || [];
  
  const processes = propProcesses || (hookProcesses.map(p => ({ 
    id: p.id, 
    title: p.title || p.name, 
    name: p.name || p.title 
  })) || []);

  const handleCreateExecution = () => {
    setSelectedExecution(undefined);
    setDialogOpen(true);
  };

  const handleEditExecution = (execution: ProcessExecution) => {
    setSelectedExecution(execution);
    setDialogOpen(true);
  };

  const handleSaveExecution = async (executionData: any) => {
    try {
      if (selectedExecution) {
        if (propOnEditExecution) {
          propOnEditExecution({ 
            ...executionData, 
            id: selectedExecution.id, 
            processId: executionData.processId || selectedExecution.processId,
            processName: executionData.processName || selectedExecution.processName,
            createdAt: selectedExecution.createdAt || new Date().toISOString() 
          });
        } else {
          await updateExecution(selectedExecution.id, { 
            ...executionData, 
            createdAt: selectedExecution.createdAt || new Date().toISOString() 
          });
        }
      } else {
        const newExecution = { 
          ...executionData, 
          processId: executionData.processId || "",
          processName: executionData.processName || "Novo processo",
          createdAt: executionData.createdAt || new Date().toISOString() 
        };
        if (propOnCreateExecution) {
          propOnCreateExecution(newExecution);
        } else {
          await createExecution(newExecution);
        }
      }
      setDialogOpen(false);
      setSelectedExecution(undefined);
    } catch (error) {
      console.error("Error saving execution:", error);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedExecution(undefined);
  };

  const handleDeleteExecution = async (id: string) => {
    if (propOnDeleteExecution) {
      propOnDeleteExecution(id);
    } else {
      console.log("Delete execution:", id);
    }
  };

  const handleViewExecution = (id: string) => {
    console.log("View execution:", id);
  };

  const handleUpdateExecution = (id: string) => {
    const execution = executions.find(e => e.id === id);
    if (execution) {
      handleEditExecution(execution);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Execuções de Processos</h2>
          <p className="text-muted-foreground">
            Gerencie e monitore as execuções dos processos operacionais
          </p>
        </div>
        <Button onClick={handleCreateExecution}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Execução
        </Button>
      </div>

      <ExecutionsTable
        executions={executions}
        isLoading={isLoading}
        onView={handleViewExecution}
        onUpdate={handleUpdateExecution}
      />

      <ExecutionDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSaveExecution}
        execution={selectedExecution ? { 
          ...selectedExecution, 
          createdAt: selectedExecution.createdAt || new Date().toISOString() 
        } : undefined}
        processes={processes}
      />
    </div>
  );
}
