
import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarIcon, CheckCircle, XCircle, PlusCircle, FilePlus, Trash2, FileText } from "lucide-react";
import { format, isAfter } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNonConformities } from "@/hooks/useNonConformities";
import { NonConformity, NonConformityCorrectiveAction } from "@/types/non-conformity";
import { MultiSelect } from "@/components/ui/multi-select";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { useAuth } from "@/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Form schema for validation
const actionFormSchema = z.object({
  actionDescription: z.string().min(10, "A descrição deve ter pelo menos 10 caracteres"),
  departments: z.array(z.string()).min(1, "Selecione pelo menos um departamento"),
  responsibles: z.array(z.string()).min(1, "Selecione pelo menos um responsável"),
  deadline: z.date({
    required_error: "Por favor, selecione um prazo",
  }).refine((date) => isAfter(date, new Date()), {
    message: "O prazo não pode ser uma data passada"
  }),
  resources: z.string().optional(),
  status: z.string({
    required_error: "Por favor, selecione um status",
  }),
  evidence: z.string().optional()
});

type ActionFormValues = z.infer<typeof actionFormSchema>;

interface CorrectiveActionTabProps {
  nonConformity: NonConformity | null;
  correctiveActions: NonConformityCorrectiveAction[];
}

export const CorrectiveActionTab = ({ 
  nonConformity, 
  correctiveActions 
}: CorrectiveActionTabProps) => {
  const { 
    departments, 
    users, 
    addCorrectiveAction,
    completeCorrectiveAction,
    updateNonConformityStage 
  } = useNonConformities();
  
  const { session } = useAuth();
  const [editingAction, setEditingAction] = useState<NonConformityCorrectiveAction | null>(null);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [nextStageResponsible, setNextStageResponsible] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form with react-hook-form
  const form = useForm<ActionFormValues>({
    resolver: zodResolver(actionFormSchema),
    defaultValues: {
      actionDescription: "",
      departments: [],
      responsibles: [],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default to today + 30 days
      resources: "Nenhum recurso especificado.",
      status: "Planejada",
      evidence: ""
    }
  });

  // Format department options for MultiSelect
  const departmentOptions = React.useMemo(() => {
    return departments?.map(dept => ({
      id: dept.id,
      username: dept.name
    })) || [];
  }, [departments]);

  // Format user options for MultiSelect
  const userOptions = React.useMemo(() => {
    return users?.map(user => ({
      id: user.id,
      username: user.username
    })) || [];
  }, [users]);

  useEffect(() => {
    if (editingAction) {
      form.reset({
        actionDescription: editingAction.action_description,
        departments: editingAction.department_id ? [editingAction.department_id] : [],
        responsibles: [editingAction.responsible_id],
        deadline: new Date(editingAction.deadline),
        resources: editingAction.resources || "Nenhum recurso especificado.",
        status: editingAction.status || "Planejada",
        evidence: editingAction.evidence || ""
      });
    } else {
      form.reset({
        actionDescription: "",
        departments: [],
        responsibles: [],
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        resources: "Nenhum recurso especificado.",
        status: "Planejada",
        evidence: ""
      });
    }
  }, [editingAction, form]);

  const handleCreateAction = () => {
    setEditingAction(null);
    setIsFormDialogOpen(true);
  };

  const handleEditAction = (action: NonConformityCorrectiveAction) => {
    setEditingAction(action);
    setIsFormDialogOpen(true);
  };

  const onSubmit = async (data: ActionFormValues) => {
    if (!nonConformity) return;
    
    setIsSubmitting(true);
    try {
      // Get department names for selected department IDs
      const departmentNames = data.departments.map(deptId => {
        const dept = departments?.find(d => d.id === deptId);
        return dept?.name || "Desconhecido";
      }).join(", ");

      if (editingAction) {
        // Update existing action
        await completeCorrectiveAction.mutateAsync({
          id: editingAction.id,
          action_description: data.actionDescription,
          department_id: data.departments[0], // Currently using first department
          department_name: departmentNames,
          responsible_id: data.responsibles[0], // Currently using first responsible
          deadline: data.deadline.toISOString(),
          status: data.status,
          resources: data.resources,
          evidence: data.evidence,
          conclusion_description: data.status === "Concluída" ? "Ação concluída com sucesso" : undefined,
          conclusion_date: data.status === "Concluída" ? new Date().toISOString() : undefined,
          is_completed: data.status === "Concluída"
        });
        toast.success("Ação corretiva atualizada com sucesso");
      } else {
        // Create new action
        await addCorrectiveAction.mutateAsync({
          non_conformity_id: nonConformity.id,
          department_id: data.departments[0], // Currently using first department
          department_name: departmentNames,
          action_description: data.actionDescription,
          responsible_id: data.responsibles[0], // Currently using first responsible
          deadline: data.deadline.toISOString(),
          status: data.status,
          resources: data.resources,
          evidence: data.evidence
        });
        toast.success("Ação corretiva adicionada com sucesso");
      }
      
      setIsFormDialogOpen(false);
    } catch (error) {
      console.error("Error saving corrective action:", error);
      toast.error("Erro ao salvar ação corretiva");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMoveToNextStage = async () => {
    if (!nonConformity || !nextStageResponsible) return;
    
    setIsSubmitting(true);
    try {
      await updateNonConformityStage.mutateAsync({
        id: nonConformity.id,
        current_stage: 5,
        responsibleField: "effectiveness_evaluation_responsible",
        responsibleId: nextStageResponsible,
      });
      toast.success("Avançado para etapa de Avaliação de Eficácia");
    } catch (error) {
      console.error("Error moving to next stage:", error);
      toast.error("Erro ao avançar para próxima etapa");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAction = async (actionId: string) => {
    toast.error("Funcionalidade de exclusão ainda não implementada");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Planejada":
        return <Badge className="bg-blue-100 text-blue-800">Planejada</Badge>;
      case "Em Andamento":
        return <Badge className="bg-yellow-100 text-yellow-800">Em Andamento</Badge>;
      case "Concluída":
        return <Badge className="bg-green-100 text-green-800">Concluída</Badge>;
      case "Atrasada":
        return <Badge className="bg-red-100 text-red-800">Atrasada</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const isUserResponsible = () => {
    if (!session?.user_id || !nonConformity) return false;
    return nonConformity.corrective_action_responsible === session.user_id;
  };

  const areAllActionsCompleted = correctiveActions.length > 0 && 
    correctiveActions.every(action => action.status === "Concluída" || action.is_completed);

  const getOverallStatus = () => {
    if (correctiveActions.length === 0) return "Planejada";
    
    if (correctiveActions.every(action => action.status === "Concluída" || action.is_completed)) 
      return "Concluída";
    
    if (correctiveActions.some(action => action.status === "Atrasada")) 
      return "Atrasada";
    
    if (correctiveActions.some(action => action.status === "Em Andamento")) 
      return "Em Andamento";
    
    return "Planejada";
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-6">
        {/* Action List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Ações Corretivas</h3>
            {(nonConformity?.current_stage === 4 && isUserResponsible()) && (
              <Button onClick={handleCreateAction}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Adicionar Nova Ação Corretiva
              </Button>
            )}
          </div>
          
          {correctiveActions.length === 0 ? (
            <div className="text-center p-8 border rounded-md bg-muted/10">
              <p className="text-muted-foreground">Nenhuma ação corretiva registrada ainda.</p>
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Departamento</TableHead>
                    <TableHead>Responsável</TableHead>
                    <TableHead>Prazo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {correctiveActions.map((action, index) => {
                    const responsible = users?.find(u => u.id === action.responsible_id);
                    const actionId = `AC-${String(index + 1).padStart(3, '0')}`;
                    return (
                      <TableRow key={action.id}>
                        <TableCell>{actionId}</TableCell>
                        <TableCell className="max-w-xs truncate">{action.action_description}</TableCell>
                        <TableCell>{action.department_name}</TableCell>
                        <TableCell>{responsible?.username || "N/A"}</TableCell>
                        <TableCell>{format(new Date(action.deadline), "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                          {getStatusBadge(action.status || (action.is_completed ? "Concluída" : "Planejada"))}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            {isUserResponsible() && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditAction(action)}
                                  title="Editar"
                                >
                                  <FileText className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteAction(action.id)}
                                  title="Excluir"
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                          {action.conclusion_description && (
                            <div className="text-xs text-gray-500 text-right mt-1">
                              <p><strong>Conclusão:</strong> {action.conclusion_description}</p>
                              {action.conclusion_date && (
                                <p><strong>Data:</strong> {format(new Date(action.conclusion_date), "dd/MM/yyyy")}</p>
                              )}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
        
        {/* Overall Status */}
        <div className="border p-4 rounded-md">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium mb-1">Status Geral da Ação Corretiva</h4>
              <div className="flex items-center">
                {getStatusBadge(getOverallStatus())}
              </div>
            </div>
            
            {nonConformity?.current_stage === 4 && 
             areAllActionsCompleted && 
             isUserResponsible() && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nextResponsible">Responsável pela Avaliação de Eficácia</Label>
                  <Select 
                    value={nextStageResponsible} 
                    onValueChange={setNextStageResponsible}
                  >
                    <SelectTrigger id="nextResponsible" className="w-[250px]">
                      <SelectValue placeholder="Selecione o responsável" />
                    </SelectTrigger>
                    <SelectContent>
                      {users?.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.username}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleMoveToNextStage} 
                  disabled={isSubmitting || !nextStageResponsible || !areAllActionsCompleted}
                  className="w-full"
                >
                  Avançar para Avaliação de Eficácia
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {/* Action Form Dialog */}
        <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingAction ? "Editar Ação Corretiva" : "Adicionar Nova Ação Corretiva"}
              </DialogTitle>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="actionDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição da Ação Corretiva</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Descreva detalhadamente a ação corretiva" 
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="departments"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departamentos Envolvidos</FormLabel>
                        <FormControl>
                          <MultiSelect
                            options={departmentOptions}
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Selecionar departamentos"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="responsibles"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Responsáveis pela Ação</FormLabel>
                        <FormControl>
                          <MultiSelect
                            options={userOptions}
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Selecionar responsáveis"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="deadline"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Prazo para Implementação</FormLabel>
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
                                  <span>Selecione um prazo</span>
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
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status da Ação Corretiva</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Planejada">Planejada</SelectItem>
                            <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                            <SelectItem value="Concluída">Concluída</SelectItem>
                            <SelectItem value="Atrasada">Atrasada</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="resources"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recursos Necessários</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descreva os recursos necessários para esta ação"
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="evidence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Evidências de Implementação</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descreva as evidências de implementação desta ação"
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsFormDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="animate-spin mr-2">&#8203;</span>
                        Salvando...
                      </>
                    ) : (
                      'Salvar'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};
