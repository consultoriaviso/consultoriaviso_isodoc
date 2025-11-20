
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Equipment, MaintenanceRecord } from "@/types/maintenance";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

interface CorrectiveMaintenanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  maintenance: MaintenanceRecord | null;
  equipment: Equipment | null;
  onClose: () => void;
  onSaved: () => void;
}

const formSchema = z.object({
  type: z.enum(["Preventive", "Corrective"]),
  description: z.string().min(5, "Descrição é obrigatória"),
  startDate: z.date(),
  dueDate: z.date(),
  status: z.enum(["Planned", "InProgress", "Completed", "Cancelled"]),
  files: z.any().optional(),
  responsibleName: z.string().min(2, "Responsável é obrigatório"),
});

export function CorrectiveMaintenanceDialog({ 
  open, 
  onOpenChange, 
  maintenance, 
  equipment,
  onClose, 
  onSaved 
}: CorrectiveMaintenanceDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const isEditing = !!maintenance;
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: maintenance?.type || "Preventive",
      description: maintenance?.description || "",
      startDate: maintenance?.startDate ? new Date(maintenance.startDate) : new Date(),
      dueDate: maintenance?.dueDate ? new Date(maintenance.dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: maintenance?.status || "Planned",
      responsibleName: maintenance?.responsibleName || "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!equipment && !maintenance) {
      toast.error("Equipamento não selecionado");
      return;
    }
    
    setIsSubmitting(true);

    try {
      // Upload files if any
      const evidenceUrls: string[] = maintenance?.evidenceUrls || [];
      
      if (files.length > 0) {
        for (const file of files) {
          const fileName = `${Date.now()}-${file.name}`;
          const { data, error } = await supabase.storage
            .from("maintenance")
            .upload(`evidence/${fileName}`, file);
          
          if (error) throw error;
          
          if (data) {
            const publicUrl = supabase.storage
              .from("maintenance")
              .getPublicUrl(`evidence/${fileName}`).data.publicUrl;
            
            evidenceUrls.push(publicUrl);
          }
        }
      }

      const maintenanceData = {
        equipment_id: maintenance?.equipmentId || equipment?.id,
        type: values.type,
        description: values.description,
        start_date: values.startDate.toISOString(),
        due_date: values.dueDate.toISOString(),
        status: values.status,
        responsible_name: values.responsibleName,
        evidence_urls: evidenceUrls,
        completed_date: values.status === "Completed" ? new Date().toISOString() : maintenance?.completedDate,
      };

      if (isEditing && maintenance) {
        const { error } = await supabase
          .from("maintenance_records")
          .update(maintenanceData)
          .eq("id", maintenance.id);

        if (error) throw error;
        
        // Add history entry
        await supabase.from("maintenance_history").insert([{
          maintenance_id: maintenance.id,
          status: values.status,
          notes: `Status changed to ${values.status}`,
          performed_by: values.responsibleName,
        }]);
        
        toast.success("Registro de manutenção atualizado com sucesso");
      } else {
        const { data, error } = await supabase
          .from("maintenance_records")
          .insert([maintenanceData])
          .select();

        if (error) throw error;
        
        if (data && data.length > 0) {
          // Add history entry
          await supabase.from("maintenance_history").insert([{
            maintenance_id: data[0].id,
            status: values.status,
            notes: "Maintenance record created",
            performed_by: values.responsibleName,
          }]);
        }
        
        toast.success("Registro de manutenção criado com sucesso");
      }

      if (values.status === "Completed" && equipment) {
        // Update equipment last maintenance date
        await supabase
          .from("maintenance_equipment")
          .update({
            last_maintenance_date: new Date().toISOString(),
            status: "Active",
          })
          .eq("id", equipment.id);
      }

      setFiles([]);
      onSaved();
    } catch (error) {
      console.error("Erro ao salvar registro de manutenção:", error);
      toast.error("Erro ao salvar registro de manutenção");
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      // Check file size (5MB limit)
      const oversizedFiles = selectedFiles.filter(file => file.size > 5 * 1024 * 1024);
      
      if (oversizedFiles.length > 0) {
        toast.error("Alguns arquivos excedem o limite de 5MB");
        return;
      }
      
      setFiles(prev => [...prev, ...selectedFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing 
              ? "Editar Registro de Manutenção" 
              : `Nova Manutenção - ${equipment?.name || ""}`}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Manutenção*</FormLabel>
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
                      <SelectItem value="Preventive">Preventiva</SelectItem>
                      <SelectItem value="Corrective">Corretiva</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição*</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Descreva a manutenção a ser realizada"
                      className="resize-none"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsibleName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Responsável*</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do responsável" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data de Início*</FormLabel>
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
                name="dueDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data de Conclusão Prevista*</FormLabel>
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
                          disabled={(date) =>
                            date < new Date(form.getValues().startDate)
                          }
                          initialFocus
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
                      <SelectItem value="Planned">Planejada</SelectItem>
                      <SelectItem value="InProgress">Em Andamento</SelectItem>
                      <SelectItem value="Completed">Concluída</SelectItem>
                      <SelectItem value="Cancelled">Cancelada</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="files"
              render={() => (
                <FormItem>
                  <FormLabel>Comprovantes (PDF/JPG, máx. 5MB)</FormLabel>
                  <FormControl>
                    <div className="border-2 border-dashed rounded-md p-4 bg-muted/50 relative">
                      <Input 
                        type="file" 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        accept=".pdf,.jpg,.jpeg,.png"
                        multiple
                        onChange={handleFileChange}
                      />
                      <div className="flex flex-col items-center justify-center gap-2 text-center">
                        <Upload className="h-8 w-8 text-muted-foreground" />
                        <p className="text-sm font-medium text-muted-foreground">
                          Arraste arquivos ou clique para selecionar
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Formatos aceitos: PDF, JPG, PNG (máx. 5MB)
                        </p>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {files.length > 0 && (
              <div className="border rounded-md p-2 space-y-1">
                <p className="text-sm font-medium">Arquivos selecionados:</p>
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="truncate max-w-[200px]">{file.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="h-8 px-2"
                    >
                      Remover
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {maintenance?.evidenceUrls && maintenance.evidenceUrls.length > 0 && (
              <div className="border rounded-md p-2 space-y-1">
                <p className="text-sm font-medium">Comprovantes anexados:</p>
                {maintenance.evidenceUrls.map((url, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="truncate max-w-[200px]">
                      Comprovante {index + 1}
                    </span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline"
                    >
                      Visualizar
                    </a>
                  </div>
                ))}
              </div>
            )}

            <DialogFooter className="pt-4">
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
