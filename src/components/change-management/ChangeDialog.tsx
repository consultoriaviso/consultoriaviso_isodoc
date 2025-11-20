
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Trash } from "lucide-react";
import { AITextField } from "@/components/management-review/AITextField";
import { useChangeManagement } from "@/hooks/useChangeManagement";
import { ChangeRequest, ChangeStatus, ChangeApprover } from "@/types/change-management";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ChangeDialogProps {
  changeId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ChangeDialog({ changeId, isOpen, onClose }: ChangeDialogProps) {
  const [activeTab, setActiveTab] = useState("basic");
  const [readOnly, setReadOnly] = useState(false);
  const { 
    getChange, 
    saveChange, 
    createChange, 
    generateCode,
    generateAISummary,
    clearAISummary,
    isLoading,
    isAILoading
  } = useChangeManagement();

  const existingChange = changeId ? getChange(changeId) : null;
  
  const defaultValues: Partial<ChangeRequest> = existingChange || {
    code: generateCode("FQ"),
    title: "",
    proposer: "",
    proposerName: "Usuário Atual", // Replace with actual user name
    description: "",
    aiSummary: "",
    reason: "",
    intendedOutcome: "",
    estimatedTime: { value: 1, unit: 'Days' },
    resources: "",
    estimatedCosts: 0,
    stakeholdersImpact: "",
    operationalImpact: "",
    risks: [],
    actionPlan: "",
    status: "Draft",
    approvers: [],
    history: []
  };

  const form = useForm<Partial<ChangeRequest>>({
    defaultValues
  });

  // Update form if existing change is loaded
  useEffect(() => {
    if (existingChange) {
      Object.keys(existingChange).forEach((key) => {
        form.setValue(key as any, (existingChange as any)[key]);
      });
      
      // If status is beyond Draft, make form readonly
      if (existingChange.status !== 'Draft') {
        setReadOnly(true);
      }
    }
  }, [existingChange, form]);

  // Handle AI summary generation for description
  const handleGenerateAISummary = async () => {
    const description = form.getValues("description") as string;
    if (!description) return;
    
    const summary = await generateAISummary(changeId || "", description);
    form.setValue("aiSummary", summary);
  };

  // Handle clearing AI summary
  const handleClearAISummary = () => {
    form.setValue("aiSummary", "");
    if (changeId) {
      clearAISummary(changeId);
    }
  };

  // Handle form submission
  const onSubmit = async (data: Partial<ChangeRequest>) => {
    try {
      if (changeId) {
        await saveChange(changeId, {
          ...data,
          status: "Pending" as ChangeStatus,
        });
      } else {
        await createChange(data);
      }
      onClose();
    } catch (error) {
      console.error("Error saving change:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {changeId ? (readOnly ? "Detalhes da Mudança" : "Editar Mudança") : "Nova Solicitação de Mudança"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="basic" value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-3">
                <TabsTrigger value="basic">Informações Básicas</TabsTrigger>
                <TabsTrigger value="details">Detalhes</TabsTrigger>
                <TabsTrigger value="approvals">Aprovações</TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic" className="space-y-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            readOnly={true} 
                            className="bg-muted" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="proposerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Solicitante</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            readOnly={true} 
                            className="bg-muted" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Caso de Mudança</FormLabel>
                        <FormControl>
                          <div className="space-y-2">
                            <Textarea 
                              {...field} 
                              readOnly={readOnly} 
                              className={`min-h-[100px] ${readOnly ? "bg-muted" : ""}`} 
                            />
                            {!readOnly && (
                              <div className="flex justify-end gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={handleGenerateAISummary}
                                  disabled={isAILoading || !form.getValues("description")}
                                  title="Processar com IA"
                                >
                                  <Brain className="h-4 w-4" />
                                </Button>
                                {form.getValues("aiSummary") && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={handleClearAISummary}
                                    title="Limpar resultado da IA"
                                  >
                                    <Trash className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="aiSummary"
                    render={({ field }) => (
                      <FormItem>
                        {field.value && (
                          <>
                            <FormLabel>Resumo IA</FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                readOnly={true} 
                                className="bg-blue-50 min-h-[80px]" 
                              />
                            </FormControl>
                          </>
                        )}
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Motivo da Mudança</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="intendedOutcome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resultado Pretendido</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
              
              <TabsContent value="details" className="space-y-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="estimatedTime.value"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tempo Estimado</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1"
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            readOnly={readOnly} 
                            className={readOnly ? "bg-muted" : ""} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="estimatedTime.unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unidade</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={readOnly}
                        >
                          <FormControl>
                            <SelectTrigger className={readOnly ? "bg-muted" : ""}>
                              <SelectValue placeholder="Selecione a unidade" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Days">Dias</SelectItem>
                            <SelectItem value="Weeks">Semanas</SelectItem>
                            <SelectItem value="Months">Meses</SelectItem>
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
                          {...field} 
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="estimatedCosts"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custos Estimados</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="0"
                          {...field} 
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="stakeholdersImpact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Impacto nas Partes Interessadas</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="operationalImpact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Impacto Operacional</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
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
                          {...field} 
                          readOnly={readOnly} 
                          className={readOnly ? "bg-muted" : ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
              
              <TabsContent value="approvals" className="space-y-4 pt-4">
                <div className="space-y-4 border p-4 rounded-md">
                  <h3 className="font-medium">Aprovadores</h3>
                  {form.getValues("approvers")?.length ? (
                    <div className="space-y-2">
                      {(form.getValues("approvers") || []).map((approver: ChangeApprover, index) => (
                        <div key={index} className="flex justify-between items-center p-2 border rounded">
                          <div>
                            <p className="font-medium">
                              {typeof approver.user === 'object' ? approver.user.name : approver.userName || 'Usuário'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {approver.role}
                            </p>
                          </div>
                          <div>
                            {approver.approved === true && <span className="text-green-500">Aprovado</span>}
                            {approver.approved === false && <span className="text-red-500">Rejeitado</span>}
                            {approver.approved === undefined && <span className="text-yellow-500">Pendente</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Nenhum aprovador definido</p>
                  )}
                </div>
                
                {!readOnly && (
                  <div className="border p-4 rounded-md">
                    <h3 className="font-medium mb-4">Adicionar Aprovador</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="approver">Aprovador</Label>
                        <Input 
                          id="approver" 
                          placeholder="Selecione um aprovador" 
                          value="Gerente de Qualidade" 
                          readOnly
                        />
                      </div>
                      <div>
                        <Label htmlFor="approverRole">Papel</Label>
                        <Select defaultValue="Admin">
                          <SelectTrigger id="approverRole">
                            <SelectValue placeholder="Selecione um papel" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Admin">Admin</SelectItem>
                            <SelectItem value="CEO">CEO</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2">
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="w-full"
                          onClick={() => {
                            const approvers = form.getValues("approvers") || [];
                            form.setValue("approvers", [
                              ...approvers,
                              {
                                user: "user123",
                                userName: "Gerente de Qualidade",
                                role: "Admin",
                                approved: false
                              } as ChangeApprover
                            ]);
                          }}
                        >
                          Adicionar Aprovador
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              {!readOnly && (
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Salvando..." : (changeId ? "Atualizar" : "Salvar")}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
