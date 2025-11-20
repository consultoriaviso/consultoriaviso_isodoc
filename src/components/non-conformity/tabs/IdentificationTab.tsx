import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { NonConformity, NonConformityStage } from "@/types/non-conformity";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/providers/AuthProvider";
import { useNonConformities } from "@/hooks/useNonConformities";
import { supabase } from "@/integrations/supabase/client";
import { listCompanyClients } from "@/services/companyClients";
import { Switch } from "@/components/ui/switch";
 

interface IdentificationTabProps {
  nonConformity: NonConformity | null;
  isNew: boolean;
  onDialogClose: () => void;
}

// Helper para ver se norma está selecionada
function hasStandard(nc: NonConformity | null, std: "ISO_9001" | "ISO_14001" | "ISO_45001") {
  return nc?.applicable_standards?.includes(std);
}

export const IdentificationTab: React.FC<IdentificationTabProps> = ({
  nonConformity,
  isNew,
  onDialogClose,
}) => {
  const { session } = useAuth();
  
  const { origins, types, users, createNonConformity, addOrigin, addType } = useNonConformities();
  const [isLoadingOrigins, setIsLoadingOrigins] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const [customTypes, setCustomTypes] = useState<string[]>([]);
  const [showTypeAdd, setShowTypeAdd] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");

  const formSchema = z.object({
    title: z.string().min(1, "O título é obrigatório"),
    description: z.string().min(1, "A descrição é obrigatória"),
    occurrence_date: z.date({
      required_error: "A data de ocorrência é obrigatória",
    }),
    due_date: z.date({
      required_error: "A data de conclusão é obrigatória",
    }),
    area: z.string().min(1, "A área é obrigatória"),
    type: z.string().min(1, "O tipo é obrigatório"),
    origin_id: z.string().optional(),
    origin_name_text: z.string().optional(),
    related_to_client: z.boolean().default(false),
    client_id: z.string().optional(),
    identification_responsible: z.string().min(1, "O responsável é obrigatório"),
    immediate_action_responsible: z.string().optional(),
    cause_analysis_responsible: z.string().optional(),
    corrective_action_responsible: z.string().optional(),
    effectiveness_evaluation_responsible: z.string().optional(),
  }).refine((vals) => !!(vals.origin_id || (vals.origin_name_text && vals.origin_name_text.trim().length > 0)), {
    path: ["origin_id"],
    message: "A origem é obrigatória",
  });

  const addDays = (date: Date, days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      title: nonConformity?.title || "",
      description: nonConformity?.description || "",
      occurrence_date: nonConformity?.occurrence_date
        ? new Date(nonConformity.occurrence_date)
        : new Date(),
      due_date: nonConformity?.due_date
        ? new Date(nonConformity.due_date)
        : addDays(new Date(), 20),
      area: nonConformity?.area || "",
      type: nonConformity?.type || "",
      origin_id: nonConformity?.origin_id || "",
      origin_name_text: nonConformity?.origin_name || "",
      related_to_client: false,
      client_id: undefined,
      identification_responsible:
        nonConformity?.identification_responsible || session?.user_id || "",
      immediate_action_responsible:
        nonConformity?.immediate_action_responsible || "none",
      cause_analysis_responsible:
        nonConformity?.cause_analysis_responsible || "none",
      corrective_action_responsible:
        nonConformity?.corrective_action_responsible || "none",
      effectiveness_evaluation_responsible:
        nonConformity?.effectiveness_evaluation_responsible || "none",
  },
  });

  const [dueDateEdited, setDueDateEdited] = useState(false);
  useEffect(() => {
    const occ = form.watch('occurrence_date');
    if (occ && !dueDateEdited && isNew) {
      form.setValue('due_date', addDays(occ, 20), { shouldDirty: true });
    }
  }, [form.watch('occurrence_date')]);

  const handleCreateNonConformity = async (
    values: z.infer<typeof formSchema>
  ) => {
    if (!session) {
      toast.error("Sessão não encontrada. Por favor, faça login novamente.");
      return;
    }

    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      console.log("Form values:", values);
      
      const selectedOrigin = origins?.find(o => o.id === values.origin_id);
      const isPreset = (values.origin_id || '').startsWith('preset:');
      const isCustom = (values.origin_id || '').startsWith('custom:');
      const originNameFromChoice = isPreset
        ? (values.origin_id === 'preset:auditoria_interna' ? 'Auditoria Interna' : values.origin_id === 'preset:auditoria_externa' ? 'Auditoria Externa' : 'Outra forma')
        : isCustom
          ? (values.origin_id || '').replace('custom:', '')
          : (selectedOrigin?.name || values.origin_name_text || '');
      
      let generatedCode = '';
      try {
        const resp = await (supabase as any).functions.invoke('nc-next-code', { body: {} });
        generatedCode = resp?.data?.code || '';
      } catch (_) {}
      if (!generatedCode) {
        try {
          const { data } = await supabase
            .from('non_conformities')
            .select('code')
            .like('code', 'NC-%')
            .order('created_at', { ascending: false })
            .limit(200);
          let maxNum = 0;
          for (const row of (data || [])) {
            const code = (row as any)?.code || '';
            const m = code.match(/^NC-(\d+)$/);
            if (m) {
              const n = parseInt(m[1], 10);
              if (!isNaN(n)) maxNum = Math.max(maxNum, n);
            }
          }
          const next = maxNum + 1;
          generatedCode = `NC-${String(next).padStart(4, '0')}`;
        } catch (_) {}
      }

      const newNonConformity = {
        code: generatedCode || `NC-${String(Math.floor(Math.random() * 10000)).padStart(4,'0')}`,
        title: values.title,
        description: values.description,
        occurrence_date: values.occurrence_date.toISOString(),
        emission_date: new Date().toISOString(),
        due_date: values.due_date.toISOString(),
        area: values.area,
        type: values.type,
        origin_id: isPreset || isCustom ? null : values.origin_id,
        origin_name: originNameFromChoice,
        status: "Aberta" as const,
        current_stage: 1 as NonConformityStage,
        created_by: session.user_id,
        identification_responsible: values.identification_responsible,
        immediate_action_responsible: values.immediate_action_responsible === "none" ? null : values.immediate_action_responsible,
        followers: values.followers || [],
        cause_analysis_responsible: values.cause_analysis_responsible === "none" ? null : values.cause_analysis_responsible,
        corrective_action_responsible: values.corrective_action_responsible === "none" ? null : values.corrective_action_responsible,
        effectiveness_evaluation_responsible: values.effectiveness_evaluation_responsible === "none" ? null : values.effectiveness_evaluation_responsible,
      };

      console.log("Creating non-conformity with:", newNonConformity);
      
      await createNonConformity.mutateAsync(newNonConformity);
      toast.success("Não conformidade criada com sucesso!");
      onDialogClose();
    } catch (error) {
      console.error("Error creating non-conformity:", error);
      toast.error("Erro ao criar não conformidade. Verifique o console para mais detalhes.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const refetchOrigins = () => {
    queryClient.invalidateQueries({ queryKey: ["nonConformityOrigins"] });
  };

  const handleNewOriginSuccess = () => {
    setIsNewOriginDialogOpen(false);
    refetchOrigins();
  };

  const handleAddOrigin = async (data: { name: string }) => {
    try {
      await addOrigin.mutateAsync(data);
      handleNewOriginSuccess();
      return true;
    } catch (error) {
      console.error("Error adding origin:", error);
      // Fallback: adicionar localmente e selecionar
      const local = { id: `custom:${data.name}`, name: data.name };
      setCustomOrigins((prev) => [...prev, local]);
      form.setValue('origin_id', `custom:${data.name}`);
      form.setValue('origin_name_text', data.name);
      setIsNewOriginDialogOpen(false);
      return true;
    }
  };

  const noOriginsAvailable = !origins || origins.length === 0;
  const [customOrigins, setCustomOrigins] = useState<Array<{ id: string; name: string }>>([]);
  const [showOriginAdd, setShowOriginAdd] = useState(false);
  const [newOriginName, setNewOriginName] = useState("");
  const [companyClients, setCompanyClients] = useState<Array<{ id: string; name: string }>>([]);
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const rows = await listCompanyClients();
        setCompanyClients(rows.map((c:any)=>({ id: String(c.id), name: c.name })));
      } catch (_) {
        setCompanyClients([]);
      }
    };
    fetchClients();
  }, []);

  return (
    <div className="space-y-4">
      {isNew ? (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleCreateNonConformity)}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input placeholder="Título da não conformidade" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="related_to_client"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relacionado a cliente?</FormLabel>
                    <div className="flex items-center space-x-2">
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                      <span>{field.value ? "Sim" : "Não"}</span>
                    </div>
                  </FormItem>
                )}
              />

              {form.watch('related_to_client') && (
                <FormField
                  control={form.control}
                  name="client_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o cliente" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {companyClients.map((c)=> (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="occurrence_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data de Ocorrência</FormLabel>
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
                              format(field.value, "dd/MM/yyyy", { locale: ptBR })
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
                          initialFocus
                          locale={ptBR}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="due_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data de conclusão</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                            onClick={() => setDueDateEdited(true)}
                          >
                            {field.value ? (
                              format(field.value, "dd/MM/yyyy", { locale: ptBR })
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
                          onSelect={(d) => { setDueDateEdited(true); field.onChange(d); }}
                          initialFocus
                          locale={ptBR}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descreva a não conformidade em detalhes"
                      {...field}
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="area"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Área</FormLabel>
                    <FormControl>
                      <Input placeholder="Área da ocorrência" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <div className="flex space-x-2">
                      <div className="flex-grow">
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
                            <SelectItem value="Produto">Produto</SelectItem>
                            <SelectItem value="Processo">Processo</SelectItem>
                            <SelectItem value="Sistema">Sistema</SelectItem>
                            <SelectItem value="Documentação">Documentação</SelectItem>
                            <SelectItem value="Outro">Outro</SelectItem>
                            {(types || []).map((t) => (
                              <SelectItem key={`db:${t}`} value={t}>{t}</SelectItem>
                            ))}
                            {customTypes.map((t) => (
                              <SelectItem key={`custom:${t}`} value={t}>{t}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Popover open={showTypeAdd} onOpenChange={setShowTypeAdd}>
                        <PopoverTrigger asChild>
                          <Button type="button" variant="outline">+</Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                          <div className="space-y-2">
                            <Input
                              placeholder="Novo tipo"
                              value={newTypeName}
                              onChange={(e) => setNewTypeName(e.target.value)}
                            />
                            <div className="flex justify-end space-x-2">
                              <Button type="button" variant="outline" onClick={() => { setShowTypeAdd(false); setNewTypeName(""); }}>Cancelar</Button>
                              <Button
                                type="button"
                                onClick={async () => {
                                  const name = newTypeName.trim();
                                  if (!name) return;
                                  try {
                                    await addType.mutateAsync({ name });
                                    field.onChange(name);
                                  } catch (_) {
                                    setCustomTypes((prev) => [...prev, name]);
                                    field.onChange(name);
                                  }
                                  setShowTypeAdd(false);
                                  setNewTypeName("");
                                }}
                              >Salvar</Button>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="origin_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Origem</FormLabel>
                    <div className="flex space-x-2">
                      <div className="flex-grow">
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={isLoadingOrigins}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a origem" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="preset:auditoria_interna">Auditoria Interna</SelectItem>
                            <SelectItem value="preset:auditoria_externa">Auditoria Externa</SelectItem>
                            <SelectItem value="preset:outra_forma">Outra forma</SelectItem>
                            {origins?.map((origin) => (
                              <SelectItem key={origin.id} value={origin.id}>
                                {origin.name}
                              </SelectItem>
                            ))}
                            {customOrigins.map((origin) => (
                              <SelectItem key={`custom:${origin.name}`} value={`custom:${origin.name}`}>
                                {origin.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Popover open={showOriginAdd} onOpenChange={setShowOriginAdd}>
                        <PopoverTrigger asChild>
                          <Button type="button" variant="outline">+</Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                          <div className="space-y-2">
                            <Input
                              placeholder="Nova origem"
                              value={newOriginName}
                              onChange={(e) => setNewOriginName(e.target.value)}
                            />
                            <div className="flex justify-end space-x-2">
                              <Button type="button" variant="outline" onClick={() => { setShowOriginAdd(false); setNewOriginName(""); }}>Cancelar</Button>
                              <Button
                                type="button"
                                onClick={async () => {
                                  const name = newOriginName.trim();
                                  if (!name) return;
                                  try {
                                    const resp = await addOrigin.mutateAsync({ name });
                                    const created = (resp as any)?.id ? resp : (resp as any)?.origin;
                                    if (created?.id) {
                                      form.setValue('origin_id', created.id);
                                      form.clearErrors('origin_id');
                                    } else {
                                      const local = { id: `custom:${name}`, name };
                                      setCustomOrigins((prev) => [...prev, local]);
                                      form.setValue('origin_id', local.id);
                                      form.setValue('origin_name_text', name);
                                    }
                                  } catch (_) {
                                    const local = { id: `custom:${name}`, name };
                                    setCustomOrigins((prev) => [...prev, local]);
                                    form.setValue('origin_id', local.id);
                                    form.setValue('origin_name_text', name);
                                  } finally {
                                    setShowOriginAdd(false);
                                    setNewOriginName("");
                                  }
                                }}
                              >Salvar</Button>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="identification_responsible"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável pela identificação</FormLabel>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              <FormField
                control={form.control}
                name="immediate_action_responsible"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável pela ação imediata</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o responsável pela ação imediata" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Selecionar depois</SelectItem>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              <FormField
                control={form.control}
                name="cause_analysis_responsible"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável pela análise de causa</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o responsável pela análise de causa" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Selecionar depois</SelectItem>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              <FormField
                control={form.control}
                name="corrective_action_responsible"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável pela ação corretiva</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o responsável pela ação corretiva" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Selecionar depois</SelectItem>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              <FormField
                control={form.control}
                name="effectiveness_evaluation_responsible"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável pela avaliação de eficácia</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o responsável pela avaliação de eficácia" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Selecionar depois</SelectItem>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="followers"
                render={() => (
                  <FormItem>
                    <FormLabel>Seguidores</FormLabel>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(users || []).map((user) => {
                        const checked = (form.getValues('followers') || []).includes(user.id);
                        return (
                          <div key={`f-${user.id}`} className="flex items-center space-x-2">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(val) => {
                                const curr = new Set(form.getValues('followers') || []);
                                if (val) curr.add(user.id); else curr.delete(user.id);
                                form.setValue('followers', Array.from(curr), { shouldDirty: true, shouldValidate: true });
                              }}
                            />
                            <Label>{user.username}</Label>
                          </div>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={onDialogClose}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting || createNonConformity.isPending || !form.formState.isValid}
              >
                {isSubmitting || createNonConformity.isPending ? "Criando..." : "Criar Não Conformidade"}
              </Button>
            </div>
          </form>
        </Form>
      ) : (
        <div>
          <h3 className="text-lg font-medium mb-4">Detalhes da Identificação</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium mb-1">Código</h4>
                <p>{nonConformity?.code}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Título</h4>
                <p>{nonConformity?.title}</p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-1">Descrição</h4>
              <p className="text-sm text-muted-foreground">
                {nonConformity?.description}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="text-sm font-medium mb-1">Data de Ocorrência</h4>
                <p>
                  {nonConformity?.occurrence_date
                    ? format(new Date(nonConformity.occurrence_date), "dd/MM/yyyy", {
                        locale: ptBR,
                      })
                    : "N/A"}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Data de Emissão</h4>
                <p>
                  {nonConformity?.emission_date
                    ? format(new Date(nonConformity.emission_date), "dd/MM/yyyy", {
                        locale: ptBR,
                      })
                    : "N/A"}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Prazo</h4>
                <p>
                  {nonConformity?.due_date
                    ? format(new Date(nonConformity.due_date), "dd/MM/yyyy", {
                        locale: ptBR,
                      })
                    : "N/A"}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="text-sm font-medium mb-1">Criado por</h4>
                <p>
                  { (nonConformity as any)?.created_by_user?.username
                    ? `${(nonConformity as any).created_by_user.username} (${(nonConformity as any).created_by_user.email})`
                    : (nonConformity?.created_by || 'N/A')
                  }
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="text-sm font-medium mb-1">Data de conclusão</h4>
                <p>
                  {nonConformity?.due_date
                    ? format(new Date(nonConformity.due_date), "dd/MM/yyyy", {
                        locale: ptBR,
                      })
                    : "N/A"}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="text-sm font-medium mb-1">Tipo</h4>
                <p>{nonConformity?.type}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Área</h4>
                <p>{nonConformity?.area}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Origem</h4>
                <p>{nonConformity?.origin_name}</p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-1">Status</h4>
              <p>{nonConformity?.status}</p>
            </div>
          </div>
        </div>
      )}

      {/* Inclusão de origem via Popover inline; diálogo removido */}

      {/* Campos ambientais ISO 14001 */}
      {hasStandard(nonConformity, "ISO_14001") && (
        <Card className="mt-4">
          <CardTitle className="px-4 pt-4 pb-2 text-green-700">Campos Ambientais (ISO 14001)</CardTitle>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Aspecto Relacionado</Label>
              <Input
                value={nonConformity?.environmental_fields?.aspecto_relacionado ?? ""}
                readOnly
                disabled
              />
            </div>
            <div>
              <Label>Compartimento Afetado</Label>
              <Input
                value={nonConformity?.environmental_fields?.compartimento_afetado ?? ""}
                readOnly
                disabled
              />
            </div>
            <div>
              <Label>Impacto Real</Label>
              <Textarea
                value={nonConformity?.environmental_fields?.impacto_real ?? ""}
                readOnly
                disabled
              />
            </div>
            <div>
              <Label>Requisito Legal Afetado</Label>
              <Input
                value={nonConformity?.environmental_fields?.requisito_legal_afetado ?? ""}
                readOnly
                disabled
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Campos SSO ISO 45001 */}
      {hasStandard(nonConformity, "ISO_45001") && (
        <Card className="mt-4">
          <CardTitle className="px-4 pt-4 pb-2 text-orange-700">Campos SSO (ISO 45001)</CardTitle>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Perigo Relacionado</Label>
              <Input
                value={nonConformity?.sso_fields?.perigo_relacionado ?? ""}
                readOnly
                disabled
              />
            </div>
            <div>
              <Label>Tipo de Exposição</Label>
              <Input
                value={nonConformity?.sso_fields?.tipo_exposicao ?? ""}
                readOnly
                disabled
              />
            </div>
            <div>
              <Label>Gravidade da Lesão</Label>
              <Input
                value={nonConformity?.sso_fields?.gravidade_lesao ?? ""}
                readOnly
                disabled
              />
            </div>
            <div>
              <Label>Tempo de Afastamento (dias)</Label>
              <Input
                value={nonConformity?.sso_fields?.tempo_afastamento ?? ""}
                readOnly
                disabled
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
