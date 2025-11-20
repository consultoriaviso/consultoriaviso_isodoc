import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { CompetenceProfile, Employee, Skill, SkillLevel, CompetenceStatus, Certificate, EducationLevel } from '@/types/competence';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, PlusCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { FunctionDialog } from './FunctionDialog';
import { CertificateUpload } from './CertificateUpload';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface EmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
  onClose: () => void;
  onSaved: () => void;
}

const skillSchema = z.object({
  id: z.string().optional(),
  skillName: z.string().min(1, "Nome da competência é obrigatório"),
  level: z.enum(["Basic", "Intermediate", "Advanced"])
});

const certificateSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["education", "skill"]),
  fileUrl: z.string().url(),
  uploadDate: z.date(),
  relatedSkill: z.string().optional(),
  verificationStatus: z.enum(["Pendente", "Verificado", "Rejeitado"])
});

const formSchema = z.object({
  name: z.string().min(2, "Nome do colaborador é obrigatório"),
  functionId: z.string().optional(),
  currentSkills: z.array(skillSchema),
  competenceStatus: z.enum(["Competent", "Partial", "NotCompetent"]),
  educationLevel: z.enum([
    "Ensino Fundamental Incompleto",
    "Ensino Fundamental Completo",
    "Ensino Médio Incompleto",
    "Ensino Médio Completo",
    "Ensino Técnico",
    "Ensino Superior Incompleto",
    "Ensino Superior Completo",
    "Pós-Graduação"
  ] as const),
  certificates: z.array(certificateSchema).optional()
});

type FormValues = z.infer<typeof formSchema>;

export function EmployeeDialog({ open, onOpenChange, employee, onClose, onSaved }: EmployeeDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profiles, setProfiles] = useState<CompetenceProfile[]>([]);
  const [selectedProfileSkills, setSelectedProfileSkills] = useState<Skill[]>([]);
  const [isFunctionDialogOpen, setIsFunctionDialogOpen] = useState(false);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [activeTab, setActiveTab] = useState("details");
  const isEditing = !!employee;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: employee?.name || "",
      functionId: employee?.functionId || "",
      currentSkills: employee?.currentSkills || [],
      competenceStatus: employee?.competenceStatus || "NotCompetent",
      educationLevel: (employee?.educationLevel as EducationLevel) || "Ensino Médio Completo",
      certificates: employee?.certificates || []
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "currentSkills"
  });

  const watchFunctionId = form.watch("functionId");
  const watchCurrentSkills = form.watch("currentSkills");
  const watchEducationLevel = form.watch("educationLevel");

  useEffect(() => {
    if (open) {
      form.reset({
        name: employee?.name || "",
        functionId: employee?.functionId || "",
        currentSkills: employee?.currentSkills || [],
        competenceStatus: employee?.competenceStatus || "NotCompetent",
        educationLevel: (employee?.educationLevel as EducationLevel) || "Ensino Médio Completo",
        certificates: employee?.certificates || []
      });
      
      setCertificates(employee?.certificates || []);
      setActiveTab("details");
    }
  }, [employee, open, form]);

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from("competence_profiles")
        .select("*")
        .order("function_name");
      
      if (error) throw error;

      const profilesWithSkills = await Promise.all(
        data.map(async (profile) => {
          const { data: skillsData, error: skillsError } = await supabase
            .from("required_skills")
            .select("*")
            .eq("profile_id", profile.id);

          if (skillsError) throw skillsError;

          return {
            id: profile.id,
            functionName: profile.function_name,
            prerequisites: profile.prerequisites,
            documentUrls: profile.document_urls,
            createdAt: new Date(profile.created_at),
            updatedAt: new Date(profile.updated_at),
            requiredSkills: skillsData.map(skill => ({
              id: skill.id,
              skillName: skill.skill_name,
              level: skill.level
            }))
          } as CompetenceProfile;
        })
      );

      setProfiles(profilesWithSkills);
    } catch (error) {
      console.error("Error fetching profiles:", error);
      toast.error("Erro ao carregar perfis de competência");
    }
  };

  useEffect(() => {
    if (open) {
      fetchProfiles();
    }
  }, [open]);

  useEffect(() => {
    if (watchFunctionId) {
      const profile = profiles.find(p => p.id === watchFunctionId);
      if (profile) {
        setSelectedProfileSkills(profile.requiredSkills);

        const educationLevels = [
          "Ensino Fundamental Incompleto",
          "Ensino Fundamental Completo",
          "Ensino Médio Incompleto",
          "Ensino Médio Completo",
          "Ensino Técnico",
          "Ensino Superior Incompleto",
          "Ensino Superior Completo",
          "Pós-Graduação"
        ];
        
        const minEducationIndex = educationLevels.indexOf(profile.prerequisites?.education || "Ensino Médio Completo");
        const employeeEducationIndex = educationLevels.indexOf(watchEducationLevel);
        
        if (minEducationIndex > -1 && employeeEducationIndex < minEducationIndex) {
          toast.warning(`Atenção: O nível de escolaridade do colaborador não atende ao requisito mínimo (${profile.prerequisites?.education || "Ensino Médio Completo"}) para esta função`);
        }
      } else {
        setSelectedProfileSkills([]);
      }
    } else {
      setSelectedProfileSkills([]);
    }
  }, [watchFunctionId, profiles, watchEducationLevel]);

  useEffect(() => {
    if (watchFunctionId && watchCurrentSkills.length > 0) {
      const profile = profiles.find(p => p.id === watchFunctionId);
      if (profile && profile.requiredSkills.length > 0) {
        let matchCount = 0;
        let isMissing = false;

        for (const required of profile.requiredSkills) {
          const matchingSkill = watchCurrentSkills.find(
            current => 
              current.skillName === required.skillName && 
              getSkillLevelValue(current.level) >= getSkillLevelValue(required.level)
          );
          
          if (matchingSkill) {
            matchCount++;
          } else {
            isMissing = true;
          }
        }

        let status: CompetenceStatus;
        if (matchCount === profile.requiredSkills.length && !isMissing) {
          status = "Competent";
        } else if (matchCount > 0) {
          status = "Partial";
        } else {
          status = "NotCompetent";
        }

        form.setValue("competenceStatus", status);
      }
    }
  }, [watchCurrentSkills, watchFunctionId, profiles, form]);

  function getSkillLevelValue(level: SkillLevel): number {
    switch (level) {
      case "Basic": return 1;
      case "Intermediate": return 2;
      case "Advanced": return 3;
      default: return 0;
    }
  }

  const handleAddFromProfile = () => {
    const currentSkillNames = new Set(watchCurrentSkills.map(s => s.skillName));
    const skillsToAdd = selectedProfileSkills.filter(
      skill => !currentSkillNames.has(skill.skillName)
    );
    
    if (skillsToAdd.length > 0) {
      skillsToAdd.forEach(skill => append({
        skillName: skill.skillName,
        level: skill.level
      }));
      toast.success(`${skillsToAdd.length} competência(s) adicionada(s)`);
    } else {
      toast.info("Todas as competências do perfil já foram adicionadas");
    }
  };

  const handleFunctionSaved = () => {
    fetchProfiles();
    toast.success("Função adicionada com sucesso");
  };

  const handleCertificatesChange = (newCertificates: Certificate[]) => {
    setCertificates(newCertificates);
  };

  const skillNames = fields.map((field, index) => {
    return form.getValues(`currentSkills.${index}.skillName`);
  }).filter(Boolean);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      if (isEditing && employee) {
        const { error: employeeError } = await supabase
          .from("employees")
          .update({
            name: values.name,
            function_id: values.functionId === "none" ? null : values.functionId,
            competence_status: values.competenceStatus,
            education_level: values.educationLevel
          })
          .eq("id", employee.id);

        if (employeeError) throw employeeError;

        const { error: deleteSkillsError } = await supabase
          .from("employee_skills")
          .delete()
          .eq("employee_id", employee.id);

        if (deleteSkillsError) throw deleteSkillsError;

        if (values.currentSkills.length > 0) {
          const { error: insertSkillsError } = await supabase
            .from("employee_skills")
            .insert(
              values.currentSkills.map(skill => ({
                employee_id: employee.id,
                skill_name: skill.skillName,
                level: skill.level
              }))
            );

          if (insertSkillsError) throw insertSkillsError;
        }

        const { error: updateCertificatesError } = await supabase
          .from("employee_certificates")
          .delete()
          .eq("employee_id", employee.id);
          
        if (updateCertificatesError) throw updateCertificatesError;
        
        if (certificates.length > 0) {
          const { error: insertCertificatesError } = await supabase
            .from("employee_certificates")
            .insert(
              certificates.map(cert => ({
                employee_id: employee.id,
                name: cert.name,
                type: cert.type,
                file_url: cert.fileUrl,
                upload_date: new Date(cert.uploadDate).toISOString(),
                related_skill: cert.relatedSkill,
                verification_status: cert.verificationStatus
              }))
            );

          if (insertCertificatesError) throw insertCertificatesError;
        }

        const { error: historyError } = await supabase
          .from("employee_history")
          .insert({
            employee_id: employee.id,
            action_type: "Atualização de Competências",
            action_result: `Status alterado para ${values.competenceStatus}`
          });

        if (historyError) throw historyError;

        toast.success("Colaborador atualizado com sucesso");
      } else {
        const { data: employeeData, error: employeeError } = await supabase
          .from("employees")
          .insert({
            name: values.name,
            function_id: values.functionId === "none" ? null : values.functionId,
            competence_status: values.competenceStatus,
            education_level: values.educationLevel
          })
          .select();

        if (employeeError) throw employeeError;

        const newEmployeeId = employeeData[0].id;

        if (values.currentSkills.length > 0) {
          const { error: skillsError } = await supabase
            .from("employee_skills")
            .insert(
              values.currentSkills.map(skill => ({
                employee_id: newEmployeeId,
                skill_name: skill.skillName,
                level: skill.level
              }))
            );

          if (skillsError) throw skillsError;
        }

        if (certificates.length > 0) {
          const { error: certificatesError } = await supabase
            .from("employee_certificates")
            .insert(
              certificates.map(cert => ({
                employee_id: newEmployeeId,
                name: cert.name,
                type: cert.type,
                file_url: cert.fileUrl,
                upload_date: new Date(cert.uploadDate).toISOString(),
                related_skill: cert.relatedSkill,
                verification_status: cert.verificationStatus
              }))
            );

          if (certificatesError) throw certificatesError;
        }

        const { error: historyError } = await supabase
          .from("employee_history")
          .insert({
            employee_id: newEmployeeId,
            action_type: "Cadastro Inicial",
            action_result: `Status inicial: ${values.competenceStatus}`
          });

        if (historyError) throw historyError;

        toast.success("Colaborador cadastrado com sucesso");
      }

      onSaved();
    } catch (error) {
      console.error("Erro ao salvar colaborador:", error);
      toast.error("Erro ao salvar colaborador");
    } finally {
      setIsSubmitting(false);
    }
  }

  const getStatusColor = (status: CompetenceStatus) => {
    switch (status) {
      case "Competent":
        return "bg-green-100 text-green-800";
      case "Partial":
        return "bg-amber-100 text-amber-800";
      case "NotCompetent":
        return "bg-rose-100 text-rose-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const translateStatus = (status: CompetenceStatus) => {
    switch (status) {
      case "Competent": return "Competente";
      case "Partial": return "Parcial";
      case "NotCompetent": return "Não Competente";
      default: return status;
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl md:max-w-4xl bg-white overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar Colaborador" : "Novo Colaborador"}</DialogTitle>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
            <TabsList className="w-full grid grid-cols-2">
              <TabsTrigger value="details">Detalhes e Competências</TabsTrigger>
              <TabsTrigger value="certificates">Certificados e Comprovantes</TabsTrigger>
            </TabsList>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <TabsContent value="details" className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome do Colaborador*</FormLabel>
                          <FormControl>
                            <Input placeholder="Digite o nome do colaborador" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="educationLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nível de Escolaridade*</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="bg-white">
                                <SelectValue placeholder="Selecione o nível de escolaridade" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-white">
                              <SelectItem value="Ensino Fundamental Incompleto">Ensino Fundamental Incompleto</SelectItem>
                              <SelectItem value="Ensino Fundamental Completo">Ensino Fundamental Completo</SelectItem>
                              <SelectItem value="Ensino Médio Incompleto">Ensino Médio Incompleto</SelectItem>
                              <SelectItem value="Ensino Médio Completo">Ensino Médio Completo</SelectItem>
                              <SelectItem value="Ensino Técnico">Ensino Técnico</SelectItem>
                              <SelectItem value="Ensino Superior Incompleto">Ensino Superior Incompleto</SelectItem>
                              <SelectItem value="Ensino Superior Completo">Ensino Superior Completo</SelectItem>
                              <SelectItem value="Pós-Graduação">Pós-Graduação</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="functionId"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between items-center">
                          <FormLabel>Função</FormLabel>
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => setIsFunctionDialogOpen(true)}
                            className="h-8 px-2 text-xs"
                          >
                            <PlusCircle className="h-3.5 w-3.5 mr-1" />
                            Nova Função
                          </Button>
                        </div>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || ""}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-white">
                              <SelectValue placeholder="Selecione uma função" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white">
                            <SelectItem value="none">Nenhuma</SelectItem>
                            {profiles.map((profile) => (
                              <SelectItem key={profile.id} value={profile.id}>
                                {profile.functionName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {watchFunctionId && watchFunctionId !== "none" && selectedProfileSkills.length > 0 && (
                    <div className="bg-muted p-3 rounded-md">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Competências do Perfil</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleAddFromProfile}
                        >
                          <PlusCircle className="h-4 w-4 mr-1" />
                          Adicionar
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedProfileSkills.map((skill, index) => (
                          <Badge key={index} variant="outline">
                            {skill.skillName}: {skill.level}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <FormLabel>Competências Atuais</FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ skillName: "", level: "Basic" })}
                      >
                        <PlusCircle className="h-4 w-4 mr-1" />
                        Adicionar
                      </Button>
                    </div>

                    {fields.length === 0 ? (
                      <div className="text-sm text-muted-foreground p-2 border rounded-md text-center">
                        Nenhuma competência cadastrada
                      </div>
                    ) : (
                      fields.map((field, index) => (
                        <div key={field.id} className="flex gap-2 items-start">
                          <div className="flex-1">
                            <FormField
                              control={form.control}
                              name={`currentSkills.${index}.skillName`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input placeholder="Nome da competência" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="w-40">
                            <FormField
                              control={form.control}
                              name={`currentSkills.${index}.level`}
                              render={({ field }) => (
                                <FormItem>
                                  <Select 
                                    onValueChange={field.onChange} 
                                    value={field.value}
                                  >
                                    <FormControl>
                                      <SelectTrigger className="bg-white">
                                        <SelectValue placeholder="Nível" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="bg-white">
                                      <SelectItem value="Basic">Básico</SelectItem>
                                      <SelectItem value="Intermediate">Intermediário</SelectItem>
                                      <SelectItem value="Advanced">Avançado</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(index)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>

                  <FormField
                    control={form.control}
                    name="competenceStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status de Competência</FormLabel>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className={getStatusColor(field.value)}>
                            {translateStatus(field.value)}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            (Calculado automaticamente com base nas competências)
                          </span>
                        </div>
                      </FormItem>
                    )}
                  />
                </TabsContent>
                
                <TabsContent value="certificates" className="pt-4">
                  <CertificateUpload 
                    employeeId={employee?.id || "new"} 
                    certificates={certificates} 
                    relatedSkills={skillNames}
                    educationLevel={form.watch("educationLevel")}
                    onCertificatesChange={handleCertificatesChange}
                  />
                </TabsContent>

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
          </Tabs>
        </DialogContent>
      </Dialog>

      <FunctionDialog 
        open={isFunctionDialogOpen} 
        onOpenChange={setIsFunctionDialogOpen} 
        onSaved={handleFunctionSaved} 
      />
    </>
  );
}
