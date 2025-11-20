
import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { CompetenceProfile, Skill, SkillLevel } from "@/types/competence";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, PlusCircle } from "lucide-react";

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: CompetenceProfile | null;
  onClose: () => void;
  onSaved: () => void;
}

const skillSchema = z.object({
  id: z.string().optional(),
  skillName: z.string().min(1, "Nome da competência é obrigatório"),
  level: z.enum(["Basic", "Intermediate", "Advanced"])
});

const formSchema = z.object({
  functionName: z.string().min(2, "Nome da função é obrigatório"),
  requiredSkills: z.array(skillSchema).min(1, "Pelo menos uma competência é necessária"),
  prerequisites: z.object({
    education: z.string().optional(),
    experience: z.string().optional()
  }).optional()
});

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

export function ProfileDialog({ open, onOpenChange, profile, onClose, onSaved }: ProfileDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!profile;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      functionName: profile?.functionName || "",
      requiredSkills: profile?.requiredSkills || [{ skillName: "", level: "Basic" as SkillLevel }],
      prerequisites: profile?.prerequisites || { education: "", experience: "" }
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "requiredSkills"
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      if (isEditing && profile) {
        // Update existing profile
        const { error: profileError } = await supabase
          .from("competence_profiles")
          .update({
            function_name: values.functionName,
            prerequisites: values.prerequisites
          })
          .eq("id", profile.id);

        if (profileError) throw profileError;

        // Handle skills updates: first delete all existing skills
        const { error: deleteSkillsError } = await supabase
          .from("required_skills")
          .delete()
          .eq("profile_id", profile.id);

        if (deleteSkillsError) throw deleteSkillsError;

        // Then insert the new skills
        const { error: insertSkillsError } = await supabase
          .from("required_skills")
          .insert(
            values.requiredSkills.map(skill => ({
              profile_id: profile.id,
              skill_name: skill.skillName,
              level: skill.level
            }))
          );

        if (insertSkillsError) throw insertSkillsError;

        toast.success("Perfil atualizado com sucesso");
      } else {
        // Create new profile
        const { data: profileData, error: profileError } = await supabase
          .from("competence_profiles")
          .insert({
            function_name: values.functionName,
            prerequisites: values.prerequisites
          })
          .select();

        if (profileError) throw profileError;

        const newProfileId = profileData[0].id;

        // Insert skills
        const { error: skillsError } = await supabase
          .from("required_skills")
          .insert(
            values.requiredSkills.map(skill => ({
              profile_id: newProfileId,
              skill_name: skill.skillName,
              level: skill.level
            }))
          );

        if (skillsError) throw skillsError;

        toast.success("Perfil cadastrado com sucesso");
      }

      onSaved();
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);
      toast.error("Erro ao salvar perfil");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Perfil" : "Novo Perfil"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="functionName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da Função*</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite o nome da função" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <FormLabel>Competências Requeridas*</FormLabel>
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

              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <FormField
                      control={form.control}
                      name={`requiredSkills.${index}.skillName`}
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
                      name={`requiredSkills.${index}.level`}
                      render={({ field }) => (
                        <FormItem>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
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
                    onClick={() => fields.length > 1 && remove(index)}
                    disabled={fields.length <= 1}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <FormLabel>Pré-requisitos</FormLabel>
              <FormField
                control={form.control}
                name="prerequisites.education"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-normal">Escolaridade Mínima</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || ""}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-white">
                          <SelectValue placeholder="Selecione a escolaridade mínima necessária" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white">
                        <SelectItem value="none">Não especificada</SelectItem>
                        {educationLevels.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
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
                name="prerequisites.experience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-normal">Experiência</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: 2 anos na área de produção" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
