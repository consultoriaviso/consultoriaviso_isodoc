import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Brain, Trash } from "lucide-react";
import { AITextField } from "@/components/management-review/AITextField";
import { useHuggingFaceAI } from "@/hooks/useHuggingFaceAI";
import { SwotFactorType, SwotFactorPriority, SwotFactorStatus } from "@/types/swot-analysis";

const formSchema = z.object({
  type: z.enum(["strength", "weakness", "opportunity", "threat"] as const),
  description: z.string().min(1, "A descrição é obrigatória"),
  aiSummary: z.string().optional(),
  priority: z.enum(["low", "medium", "high"] as const),
  status: z.enum(["active", "resolved", "archived"] as const),
  actionPlan: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface SwotFactorFormProps {
  initialValues?: Partial<FormValues>;
  onSubmit: (values: FormValues) => void;
  onCancel: () => void;
}

export function SwotFactorForm({ initialValues, onSubmit, onCancel }: SwotFactorFormProps) {
  const [description, setDescription] = useState(initialValues?.description || "");
  const [aiResult, setAiResult] = useState(initialValues?.aiSummary || "");
  const { summarizeText, isLoading } = useHuggingFaceAI();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: initialValues?.type || "strength",
      description: initialValues?.description || "",
      aiSummary: initialValues?.aiSummary || "",
      priority: initialValues?.priority || "medium",
      status: initialValues?.status || "active",
      actionPlan: initialValues?.actionPlan || "",
    },
  });

  const handleAIProcess = async () => {
    const result = await summarizeText(description);
    setAiResult(result);
    form.setValue("aiSummary", result);
  };

  const handleClear = () => {
    setAiResult("");
    form.setValue("aiSummary", "");
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    form.setValue("description", value);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="strength">Força (S)</SelectItem>
                  <SelectItem value="weakness">Fraqueza (W)</SelectItem>
                  <SelectItem value="opportunity">Oportunidade (O)</SelectItem>
                  <SelectItem value="threat">Ameaça (T)</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        <AITextField
          label="Descrição"
          value={description}
          onChange={handleDescriptionChange}
          onAIProcess={handleAIProcess}
          onClear={handleClear}
          aiResult={aiResult}
          isLoading={isLoading}
          placeholder="Descreva o fator SWOT..."
          rows={4}
        />

        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prioridade</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a prioridade" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="low">Baixa</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="resolved">Resolvido</SelectItem>
                  <SelectItem value="archived">Arquivado</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="actionPlan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Plano de Ação</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Descreva o plano de ação, se aplicável..."
                  {...field}
                  rows={3}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit">
            Salvar
          </Button>
        </div>
      </form>
    </Form>
  );
}
