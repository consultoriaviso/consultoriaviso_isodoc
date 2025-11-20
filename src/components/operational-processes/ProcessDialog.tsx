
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
import { Process, ProcessFormValues } from "@/types/operational-processes";
import { safeSelectValue } from "./utils/selectUtils";

const processSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
  code: z.string().min(1, "Código é obrigatório"),
  category: z.string().min(1, "Categoria é obrigatória"),
  owner: z.string().min(1, "Responsável é obrigatório"),
  responsible: z.string().optional(),
  objective: z.string().optional(),
  scope: z.string().optional(),
  activities: z.string().optional(),
  controls: z.string().optional(),
  metrics: z.string().optional(),
});

interface ProcessDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (process: ProcessFormValues) => void;
  process?: Process;
}

export function ProcessDialog({ open, onClose, onSave, process }: ProcessDialogProps) {
  const form = useForm<ProcessFormValues>({
    resolver: zodResolver(processSchema),
    defaultValues: {
      title: process?.title || "",
      description: process?.description || "",
      code: process?.code || "",
      category: process?.category || "",
      owner: typeof process?.owner === 'string' ? process.owner : process?.owner?.id || "",
      responsible: process?.responsible || "",
      objective: "",
      scope: "",
      activities: "",
      controls: "",
      metrics: "",
    }
  });

  useEffect(() => {
    if (process) {
      form.reset({
        title: process.title || "",
        description: process.description || "",
        code: process.code || "",
        category: process.category || "",
        owner: typeof process.owner === 'string' ? process.owner : process.owner?.id || "",
        responsible: process.responsible || "",
        objective: "",
        scope: "",
        activities: "",
        controls: "",
        metrics: "",
      });
    }
  }, [process, form]);

  const onSubmit = (data: ProcessFormValues) => {
    onSave(data);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {process ? "Editar Processo" : "Novo Processo"}
          </DialogTitle>
          <DialogDescription>
            Preencha as informações do processo operacional.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do processo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código</FormLabel>
                  <FormControl>
                    <Input placeholder="Código do processo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select
                    value={safeSelectValue(field.value)}
                    onValueChange={(value) => field.onChange(value === "not_specified" ? "" : value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_specified">Não especificado</SelectItem>
                      <SelectItem value="operacional">Operacional</SelectItem>
                      <SelectItem value="administrativo">Administrativo</SelectItem>
                      <SelectItem value="financeiro">Financeiro</SelectItem>
                      <SelectItem value="recursos_humanos">Recursos Humanos</SelectItem>
                      <SelectItem value="qualidade">Qualidade</SelectItem>
                      <SelectItem value="seguranca">Segurança</SelectItem>
                      <SelectItem value="outros">Outros</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="owner"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Proprietário</FormLabel>
                  <FormControl>
                    <Input placeholder="Responsável pelo processo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsible"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Responsável (Opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Responsável pela execução" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descreva o processo..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit">
                {process ? "Atualizar" : "Criar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
