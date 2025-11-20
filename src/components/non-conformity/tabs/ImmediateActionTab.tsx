
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CalendarIcon, Plus, Edit, Check, Trash } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useNonConformities } from "@/hooks/useNonConformities";
import { NonConformity, NonConformityImmediateAction } from "@/types/non-conformity";
import { Badge } from "@/components/ui/badge";
import { ptBR } from "date-fns/locale";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ImmediateActionTabProps {
  nonConformity: NonConformity | null;
  immediateActions: NonConformityImmediateAction[];
}

const newActionSchema = z.object({
  department_name: z.string().min(1, "O departamento é obrigatório"),
  action_description: z.string().min(1, "A descrição da ação é obrigatória"),
  responsible_id: z.string().min(1, "O responsável é obrigatório"),
  deadline: z.date(),
});

const conclusionSchema = z.object({
  conclusion_description: z.string().min(1, "A descrição da conclusão é obrigatória"),
  conclusion_date: z.date(),
});

export const ImmediateActionTab = ({ 
  nonConformity, 
  immediateActions 
}: ImmediateActionTabProps) => {
  const { departments, users, addImmediateAction, completeImmediateAction, updateNonConformityStage } = useNonConformities();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddActionDialogOpen, setIsAddActionDialogOpen] = useState(false);
  const [conclusionDialogAction, setConclusionDialogAction] = useState<NonConformityImmediateAction | null>(null);

  const newActionForm = useForm<z.infer<typeof newActionSchema>>({
    resolver: zodResolver(newActionSchema),
    defaultValues: {
      department_name: "",
      action_description: "",
      responsible_id: "",
      deadline: new Date(new Date().setDate(new Date().getDate() + 7)),
    },
  });

  const conclusionForm = useForm<z.infer<typeof conclusionSchema>>({
    resolver: zodResolver(conclusionSchema),
    defaultValues: {
      conclusion_description: "",
      conclusion_date: new Date(),
    },
  });

  const handleAddAction = async (values: z.infer<typeof newActionSchema>) => {
    if (!nonConformity) return;
    
    setIsSubmitting(true);
    try {
      await addImmediateAction.mutateAsync({
        non_conformity_id: nonConformity.id,
        department_name: values.department_name,
        action_description: values.action_description,
        responsible_id: values.responsible_id,
        deadline: values.deadline.toISOString(),
      });
      
      newActionForm.reset();
      setIsAddActionDialogOpen(false);
    } catch (error) {
      console.error("Error adding immediate action:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConcludeAction = async (values: z.infer<typeof conclusionSchema>) => {
    if (!conclusionDialogAction) return;
    
    setIsSubmitting(true);
    try {
      await completeImmediateAction.mutateAsync({
        id: conclusionDialogAction.id,
        conclusion_description: values.conclusion_description,
        conclusion_date: values.conclusion_date.toISOString(),
      });
      
      conclusionForm.reset();
      setConclusionDialogAction(null);
    } catch (error) {
      console.error("Error concluding immediate action:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextStage = async () => {
    if (!nonConformity) return;
    
    setIsSubmitting(true);
    try {
      // Update to stage 3 and set the cause analysis responsible
      await updateNonConformityStage.mutateAsync({
        id: nonConformity.id,
        current_stage: 3,
        responsibleField: "cause_analysis_responsible",
        responsibleId: nonConformity.cause_analysis_responsible || users?.[0]?.id || "",
      });
    } catch (error) {
      console.error("Error updating stage:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const allActionsCompleted = immediateActions.length > 0 && immediateActions.every(action => action.is_completed);
  const canAdvanceToNextStage = allActionsCompleted && nonConformity?.current_stage === 2;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle>Ações Imediatas/Contenção</CardTitle>
            <Dialog open={isAddActionDialogOpen} onOpenChange={setIsAddActionDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Ação
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Adicionar Ação Imediata</DialogTitle>
                </DialogHeader>
                <Form {...newActionForm}>
                  <form onSubmit={newActionForm.handleSubmit(handleAddAction)} className="space-y-4">
                    <FormField
                      control={newActionForm.control}
                      name="department_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Departamento</FormLabel>
                          <FormControl>
                            <Input placeholder="Nome do departamento" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={newActionForm.control}
                      name="action_description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Plano de Ação</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Descreva a ação a ser realizada" 
                              {...field} 
                              rows={3}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={newActionForm.control}
                      name="responsible_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Responsável pela ação</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o responsável" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {users?.map((user) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {user.username}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={newActionForm.control}
                      name="deadline"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Prazo</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? (
                                    format(field.value, "dd/MM/yyyy")
                                  ) : (
                                    <span>Selecione uma data</span>
                                  )}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date < new Date()}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsAddActionDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button 
                        type="submit"
                        disabled={isSubmitting}
                      >
                        Adicionar
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {immediateActions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma ação imediata registrada. Adicione uma nova ação.
            </div>
          ) : (
            <div className="space-y-4">
              {immediateActions.map((action) => (
                <Card key={action.id} className="overflow-hidden">
                  <div className="p-4 border-b">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium">{action.department_name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Prazo: {format(new Date(action.deadline), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                      </div>
                      <Badge variant={action.is_completed ? "default" : "outline"}>
                        {action.is_completed ? "Concluída" : "Pendente"}
                      </Badge>
                    </div>
                    <p>{action.action_description}</p>
                  </div>
                  
                  {action.is_completed ? (
                    // If completed, show conclusion details
                    <div className="p-4 bg-muted/30">
                      <div className="mb-2">
                        <h5 className="font-medium text-sm">Conclusão da Ação</h5>
                        <p className="text-xs text-muted-foreground">
                          Data: {action.conclusion_date ? format(new Date(action.conclusion_date), "dd/MM/yyyy", { locale: ptBR }) : "N/A"}
                        </p>
                      </div>
                      <p className="text-sm">{action.conclusion_description}</p>
                    </div>
                  ) : (
                    // If not completed, show action buttons
                    <div className="p-2 flex justify-end space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash className="h-4 w-4 mr-2" />
                        Excluir
                      </Button>
                      <Dialog open={conclusionDialogAction?.id === action.id} onOpenChange={(open) => !open && setConclusionDialogAction(null)}>
                        <DialogTrigger asChild>
                          <Button size="sm" onClick={() => setConclusionDialogAction(action)}>
                            <Check className="h-4 w-4 mr-2" />
                            Concluir
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Concluir Ação Imediata</DialogTitle>
                          </DialogHeader>
                          <Form {...conclusionForm}>
                            <form onSubmit={conclusionForm.handleSubmit(handleConcludeAction)} className="space-y-4">
                              <FormField
                                control={conclusionForm.control}
                                name="conclusion_description"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Conclusão da Ação</FormLabel>
                                    <FormControl>
                                      <Textarea 
                                        placeholder="Descreva como a ação foi concluída" 
                                        {...field} 
                                        rows={3}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={conclusionForm.control}
                                name="conclusion_date"
                                render={({ field }) => (
                                  <FormItem className="flex flex-col">
                                    <FormLabel>Data da Conclusão</FormLabel>
                                    <Popover>
                                      <PopoverTrigger asChild>
                                        <FormControl>
                                          <Button
                                            variant={"outline"}
                                            className={cn(
                                              "w-full pl-3 text-left font-normal",
                                              !field.value && "text-muted-foreground"
                                            )}
                                          >
                                            {field.value ? (
                                              format(field.value, "dd/MM/yyyy")
                                            ) : (
                                              <span>Selecione uma data</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                          </Button>
                                        </FormControl>
                                      </PopoverTrigger>
                                      <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                          mode="single"
                                          selected={field.value}
                                          onSelect={field.onChange}
                                          disabled={(date) => date > new Date()}
                                          initialFocus
                                        />
                                      </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <div className="flex justify-end space-x-2 pt-4">
                                <Button 
                                  type="button" 
                                  variant="outline" 
                                  onClick={() => setConclusionDialogAction(null)}
                                >
                                  Cancelar
                                </Button>
                                <Button 
                                  type="submit"
                                  disabled={isSubmitting}
                                >
                                  Concluir Ação
                                </Button>
                              </div>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Next Stage Section */}
      <Card>
        <CardHeader>
          <CardTitle>Próxima Etapa</CardTitle>
          <CardDescription>
            Selecione o responsável para a próxima etapa: Análise da Causa
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!allActionsCompleted && (
            <Alert className="mb-4">
              <AlertDescription>
                Todas as ações imediatas precisam ser concluídas antes de avançar para a próxima etapa.
              </AlertDescription>
            </Alert>
          )}
          
          <div className="flex justify-end">
            <Button 
              onClick={handleNextStage}
              disabled={!canAdvanceToNextStage || isSubmitting}
            >
              Avançar para Análise da Causa
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
