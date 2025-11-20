
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel,
  FormMessage 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ExecutionStatus, ProcessExecution } from "@/types/operational-processes";
import { safeSelectValue } from "./utils/selectUtils";

const executionSchema = z.object({
  processId: z.string().min(1, "Processo é obrigatório"),
  responsible: z.string().min(1, "Responsável é obrigatório"),
  plannedStartDate: z.string().min(1, "Data de início é obrigatória"),
  plannedEndDate: z.string().min(1, "Data de fim é obrigatória"),
  status: z.enum(["planned", "in_progress", "completed", "cancelled", "delayed", "failed"]),
  notes: z.string().optional(),
});

type ExecutionFormValues = z.infer<typeof executionSchema>;

interface ExecutionDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (execution: ExecutionFormValues) => void;
  execution?: ProcessExecution;
  processes: Array<{ id: string; title: string; name: string }>;
}

export function ExecutionDialog({ 
  open, 
  onClose, 
  onSave, 
  execution, 
  processes = [] 
}: ExecutionDialogProps) {
  const form = useForm<ExecutionFormValues>({
    resolver: zodResolver(executionSchema),
    defaultValues: {
      processId: execution?.processId || "",
      responsible: typeof execution?.responsible === 'string' ? execution.responsible : execution?.responsible?.name || "",
      plannedStartDate: execution?.plannedStartDate?.split('T')[0] || "",
      plannedEndDate: execution?.plannedEndDate?.split('T')[0] || "",
      status: execution?.status || "planned",
      notes: execution?.notes || "",
    }
  });

  useEffect(() => {
    if (execution) {
      form.reset({
        processId: execution.processId || "",
        responsible: typeof execution.responsible === 'string' ? execution.responsible : execution.responsible?.name || "",
        plannedStartDate: execution.plannedStartDate?.split('T')[0] || "",
        plannedEndDate: execution.plannedEndDate?.split('T')[0] || "",
        status: execution.status || "planned",
        notes: execution.notes || "",
      });
    }
  }, [execution, form]);

  const onSubmit = (data: ExecutionFormValues) => {
    onSave(data);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {execution ? "Editar Execução" : "Nova Execução"}
          </DialogTitle>
          <DialogDescription>
            Agende ou edite a execução de um processo operacional.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="processId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Processo</FormLabel>
                  <Select
                    value={safeSelectValue(field.value)}
                    onValueChange={(value) => field.onChange(value === "not_specified" ? "" : value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o processo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_specified">Não especificado</SelectItem>
                      {processes.map((process) => (
                        <SelectItem key={process.id} value={process.id}>
                          {process.title || process.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsible"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Responsável</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do responsável" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="plannedStartDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Início</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="plannedEndDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Fim</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    value={safeSelectValue(field.value)}
                    onValueChange={(value) => field.onChange(value === "not_specified" ? "planned" : value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planned">Planejado</SelectItem>
                      <SelectItem value="in_progress">Em Progresso</SelectItem>
                      <SelectItem value="completed">Concluído</SelectItem>
                      <SelectItem value="cancelled">Cancelado</SelectItem>
                      <SelectItem value="delayed">Atrasado</SelectItem>
                      <SelectItem value="failed">Falhou</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Adicione observações sobre a execução..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit">
                {execution ? "Atualizar" : "Criar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
