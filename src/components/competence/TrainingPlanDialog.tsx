import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TrainingPlan, TrainingOrigin, TrainingActionType, TrainingStatus, EvaluationMethod, EvaluationResult } from "@/types/competence";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { MultiSelect } from "./MultiSelect";
import { User } from "@/types/user";

interface TrainingPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trainingPlan: TrainingPlan | null;
  onClose: () => void;
  onSaved: () => void;
}

const formSchema = z.object({
  targetSkill: z.string().min(2, "Competência alvo é obrigatória"),
  origin: z.enum(["NonConformity", "Audit", "Risks", "Indicators", "Calibration", "NewProfile", "Other"]),
  originId: z.string().optional(),
  actionType: z.enum(["InternalTraining", "ExternalTraining", "OnTheJob", "Certification"]),
  employees: z.array(z.string()).min(1, "Selecione pelo menos um colaborador"),
  responsibleId: z.string().min(1, "Responsável é obrigatório"),
  plannedDate: z.date().optional().nullable(),
  duration: z.coerce.number().optional(),
  status: z.enum(["Pending", "InProgress", "Completed"]),
  evaluationMethod: z.enum(["Test", "Practical", "Indicator"]).optional().nullable(),
  evaluationResult: z.enum(["Approved", "Rejected", "Retry"]).optional().nullable(),
  validationResponsibleId: z.string().optional(),
  indicatorId: z.string().optional(),
});

export function TrainingPlanDialog({ open, onOpenChange, trainingPlan, onClose, onSaved }: TrainingPlanDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [employees, setEmployees] = useState<{ value: string; label: string }[]>([]);
  const [users, setUsers] = useState<{ value: string; label: string }[]>([]);
  const isEditing = !!trainingPlan;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      targetSkill: trainingPlan?.targetSkill || "",
      origin: trainingPlan?.origin || "Other",
      originId: trainingPlan?.originId || "",
      actionType: trainingPlan?.actionType || "InternalTraining",
      employees: Array.isArray(trainingPlan?.employees) 
        ? trainingPlan.employees.map(e => typeof e === 'string' ? e : e.id)
        : [],
      responsibleId: trainingPlan?.responsibleId || "",
      plannedDate: trainingPlan?.plannedDate || null,
      duration: trainingPlan?.duration || undefined,
      status: trainingPlan?.status || "Pending",
      evaluationMethod: trainingPlan?.evaluationMethod || null,
      evaluationResult: trainingPlan?.evaluationResult || null,
      validationResponsibleId: trainingPlan?.validationResponsibleId || "",
      indicatorId: trainingPlan?.indicatorId || "",
    },
  });

  const watchStatus = form.watch("status");

  useEffect(() => {
    const fetchEmployeesAndUsers = async () => {
      try {
        const { data: employeesData, error: employeesError } = await supabase
          .from("employees")
          .select("id, name")
          .order("name");
        
        if (employeesError) throw employeesError;

        setEmployees(employeesData.map(emp => ({
          value: emp.id,
          label: emp.name
        })));

        const { data: usersData, error: usersError } = await supabase
          .from("profiles")
          .select("id, name")
          .eq("active", true)
          .order("name");
        
        if (usersError) throw usersError;

        setUsers(usersData.map(user => ({
          value: user.id,
          label: user.name
        })));
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Erro ao carregar dados");
      }
    };

    if (open) {
      fetchEmployeesAndUsers();
    }
  }, [open]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const trainingData = {
        target_skill: values.targetSkill,
        origin: values.origin,
        origin_id: values.originId || null,
        action_type: values.actionType,
        responsible_id: values.responsibleId,
        planned_date: values.plannedDate ? values.plannedDate.toISOString() : null,
        duration: values.duration || null,
        status: values.status,
        evaluation_method: values.evaluationMethod,
        evaluation_result: values.evaluationResult,
        validation_responsible_id: values.validationResponsibleId || null,
        indicator_id: values.indicatorId || null
      };

      if (isEditing && trainingPlan) {
        const { error: updateError } = await supabase
          .from("training_plans")
          .update(trainingData)
          .eq("id", trainingPlan.id);

        if (updateError) throw updateError;

        const { error: deleteParticipantsError } = await supabase
          .from("training_participants")
          .delete()
          .eq("training_plan_id", trainingPlan.id);

        if (deleteParticipantsError) throw deleteParticipantsError;

        const { error: insertParticipantsError } = await supabase
          .from("training_participants")
          .insert(
            values.employees.map(employeeId => ({
              training_plan_id: trainingPlan.id,
              employee_id: employeeId
            }))
          );

        if (insertParticipantsError) throw insertParticipantsError;

        toast.success("Plano de treinamento atualizado com sucesso");
      } else {
        const { data: planData, error: planError } = await supabase
          .from("training_plans")
          .insert(trainingData)
          .select();

        if (planError) throw planError;

        const newPlanId = planData[0].id;

        const { error: participantsError } = await supabase
          .from("training_participants")
          .insert(
            values.employees.map(employeeId => ({
              training_plan_id: newPlanId,
              employee_id: employeeId
            }))
          );

        if (participantsError) throw participantsError;

        toast.success("Plano de treinamento criado com sucesso");
      }

      onSaved();
    } catch (error) {
      console.error("Erro ao salvar plano de treinamento:", error);
      toast.error("Erro ao salvar plano de treinamento");
    } finally {
      setIsSubmitting(false);
    }
  }

  const translateOrigin = (origin: TrainingOrigin) => {
    switch (origin) {
      case "NonConformity": return "Não Conformidade";
      case "Audit": return "Auditoria";
      case "Risks": return "Riscos";
      case "Indicators": return "Indicadores";
      case "Calibration": return "Calibração";
      case "NewProfile": return "Novo Perfil";
      case "Other": return "Outro";
      default: return origin;
    }
  };

  const translateActionType = (type: TrainingActionType) => {
    switch (type) {
      case "InternalTraining": return "Treinamento Interno";
      case "ExternalTraining": return "Treinamento Externo";
      case "OnTheJob": return "Treinamento em Serviço";
      case "Certification": return "Certificação";
      default: return type;
    }
  };

  const translateEvaluationMethod = (method: EvaluationMethod) => {
    switch (method) {
      case "Test": return "Teste";
      case "Practical": return "Prática";
      case "Indicator": return "Indicador";
      default: return method;
    }
  };

  const translateEvaluationResult = (result: EvaluationResult) => {
    switch (result) {
      case "Approved": return "Aprovado";
      case "Rejected": return "Reprovado";
      case "Retry": return "Refazer";
      default: return result;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-white overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Plano de Treinamento" : "Novo Plano de Treinamento"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="targetSkill"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Competência Alvo*</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite a competência alvo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="actionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Ação*</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-white">
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white">
                        <SelectItem value="InternalTraining">Treinamento Interno</SelectItem>
                        <SelectItem value="ExternalTraining">Treinamento Externo</SelectItem>
                        <SelectItem value="OnTheJob">Treinamento em Serviço</SelectItem>
                        <SelectItem value="Certification">Certificação</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="origin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Origem*</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-white">
                          <SelectValue placeholder="Selecione a origem" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white">
                        <SelectItem value="NonConformity">Não Conformidade</SelectItem>
                        <SelectItem value="Audit">Auditoria</SelectItem>
                        <SelectItem value="Risks">Riscos</SelectItem>
                        <SelectItem value="Indicators">Indicadores</SelectItem>
                        <SelectItem value="Calibration">Calibração</SelectItem>
                        <SelectItem value="NewProfile">Novo Perfil</SelectItem>
                        <SelectItem value="Other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="originId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID de Origem</FormLabel>
                    <FormControl>
                      <Input placeholder="ID de referência (opcional)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="plannedDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data Planejada</FormLabel>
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
                          selected={field.value || undefined}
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
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duração (horas)</FormLabel>
                    <FormControl>
                      <Input type="number" min="1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status*</FormLabel>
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
                        <SelectItem value="Pending">Pendente</SelectItem>
                        <SelectItem value="InProgress">Em Andamento</SelectItem>
                        <SelectItem value="Completed">Concluído</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="responsibleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável*</FormLabel>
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
                        {users.map(user => (
                          <SelectItem key={user.value} value={user.value}>
                            {user.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="employees"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Participantes*</FormLabel>
                  <FormControl>
                    <MultiSelect
                      options={employees}
                      selected={field.value}
                      onChange={field.onChange}
                      placeholder="Selecione os participantes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchStatus === "Completed" && (
              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <FormField
                  control={form.control}
                  name="evaluationMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Método de Avaliação</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value || undefined}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o método" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Test">Teste</SelectItem>
                          <SelectItem value="Practical">Prática</SelectItem>
                          <SelectItem value="Indicator">Indicador</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="evaluationResult"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resultado da Avaliação</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value || undefined}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o resultado" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Approved">Aprovado</SelectItem>
                          <SelectItem value="Rejected">Reprovado</SelectItem>
                          <SelectItem value="Retry">Refazer</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="validationResponsibleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsável pela Validação</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Selecione o validador" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-white">
                          <SelectItem value="none">Nenhum</SelectItem>
                          {users.map(user => (
                            <SelectItem key={user.value} value={user.value}>
                              {user.label}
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
                  name="indicatorId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID do Indicador</FormLabel>
                      <FormControl>
                        <Input placeholder="ID do indicador de referência" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span className="flex items-center gap-1">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    Salvando...
                  </span>
                ) : (
                  "Salvar"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
