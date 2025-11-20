
import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NonConformity, User } from "@/types/non-conformity";

// Form schema with validation
const formSchema = z.object({
  analysis_method: z.string().min(1, "Obrigatório"),
  analysis_description: z.string().min(1, "Obrigatório"),
  corrective_action_responsible: z.string().min(1, "Obrigatório"),
});

type FormValues = z.infer<typeof formSchema>;

interface CauseAnalysisFormProps {
  nonConformity: NonConformity | null;
  users: User[] | undefined;
  onSubmit: (values: FormValues) => Promise<void>;
}

export const CauseAnalysisForm = ({ nonConformity, users, onSubmit }: CauseAnalysisFormProps) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      analysis_method: "",
      analysis_description: "",
      corrective_action_responsible: "",
    },
  });

  const handleSubmit = async (values: FormValues) => {
    try {
      await onSubmit(values);
      form.reset();
    } catch (error) {
      console.error("Error submitting cause analysis:", error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="analysis_method"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Método de Análise</FormLabel>
              <FormControl>
                <Input placeholder="Ex: 5 Porquês, Diagrama de Ishikawa, etc." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="analysis_description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição da Análise</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Descreva a análise da causa raiz..." 
                  className="min-h-[120px]" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="corrective_action_responsible"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Responsável pela Ação Corretiva</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um responsável" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {users && users.length > 0 ? (
                    users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.username}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-users-available">Nenhum usuário disponível</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          Concluir Análise
        </Button>
      </form>
    </Form>
  );
}
