
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Calibration, Equipment } from "@/types/calibration";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface CalibrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  calibration: Calibration | null;
  equipment: Equipment[];
  onClose: () => void;
  onSaved: () => void;
}

const formSchema = z.object({
  equipmentId: z.string().min(1, "Equipamento é obrigatório"),
  type: z.enum(["Internal", "External"]).optional(),
  referenceStandard: z.string().optional(),
  responsibleId: z.string().optional(),
  plannedDate: z.date().optional().nullable(),
  executionDate: z.date().optional().nullable(),
  result: z.enum(["Approved", "Rejected"]).optional(),
  certificateUrl: z.string().optional(),
  temperature: z.string().optional(),
  humidity: z.string().optional(),
  statusPostCalibration: z.enum(["ApprovedForUse", "NeedsAdjustment", "Discard"]).optional(),
  validationDate: z.date().optional().nullable(),
  validationResponsibleId: z.string().optional(),
  maintenanceNotes: z.string().optional(),
});

export function CalibrationDialog({ 
  open, 
  onOpenChange, 
  calibration, 
  equipment,
  onClose, 
  onSaved 
}: CalibrationDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!calibration;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      equipmentId: calibration?.equipmentId || "",
      type: calibration?.type || undefined,
      referenceStandard: calibration?.referenceStandard || "",
      responsibleId: calibration?.responsibleId || "",
      plannedDate: calibration?.plannedDate ? new Date(calibration.plannedDate) : null,
      executionDate: calibration?.executionDate ? new Date(calibration.executionDate) : null,
      result: calibration?.result,
      certificateUrl: calibration?.certificateUrl || "",
      temperature: calibration?.temperature || "",
      humidity: calibration?.humidity || "",
      statusPostCalibration: calibration?.statusPostCalibration,
      validationDate: calibration?.validationDate ? new Date(calibration.validationDate) : null,
      validationResponsibleId: calibration?.validationResponsibleId || "",
      maintenanceNotes: calibration?.maintenanceNotes || "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const calibrationData = {
        equipment_id: values.equipmentId,
        type: values.type,
        reference_standard: values.referenceStandard,
        responsible_id: values.responsibleId || null,
        planned_date: values.plannedDate ? values.plannedDate.toISOString() : null,
        execution_date: values.executionDate ? values.executionDate.toISOString() : null,
        result: values.result,
        certificate_url: values.certificateUrl,
        temperature: values.temperature,
        humidity: values.humidity,
        status_post_calibration: values.statusPostCalibration,
        validation_date: values.validationDate ? values.validationDate.toISOString() : null,
        validation_responsible_id: values.validationResponsibleId || null,
        maintenance_notes: values.maintenanceNotes,
      };

      // If this is a validation and has an execution date, update the equipment's last calibration date
      if (isEditing && values.executionDate && values.statusPostCalibration && values.validationDate) {
        // Update the equipment
        const selectedEquipment = equipment.find(e => e.id === values.equipmentId);
        const nextCalibrationDate = values.executionDate ? 
          new Date(values.executionDate.getTime() + (selectedEquipment?.calibrationFrequency || 365) * 24 * 60 * 60 * 1000) : 
          null;
        
        const { error: equipmentError } = await supabase
          .from("equipment")
          .update({
            last_calibration_date: values.executionDate.toISOString(),
            next_calibration_date: nextCalibrationDate ? nextCalibrationDate.toISOString() : null,
          })
          .eq("id", values.equipmentId);

        if (equipmentError) throw equipmentError;
      }

      if (isEditing && calibration) {
        const { error } = await supabase
          .from("calibrations")
          .update(calibrationData)
          .eq("id", calibration.id);

        if (error) throw error;
        toast.success("Calibração atualizada com sucesso");
      } else {
        const { error } = await supabase
          .from("calibrations")
          .insert([calibrationData]);

        if (error) throw error;
        toast.success("Calibração cadastrada com sucesso");
      }

      onSaved();
    } catch (error) {
      console.error("Erro ao salvar calibração:", error);
      toast.error("Erro ao salvar calibração");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Calibração" : "Nova Calibração"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="equipmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Equipamento*</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o equipamento" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {equipment.map((item) => (
                        <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Calibração</FormLabel>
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
                      <SelectItem value="Internal">Interna</SelectItem>
                      <SelectItem value="External">Externa</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="referenceStandard"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Padrão de Referência</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite o padrão usado" {...field} />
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
              name="executionDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data de Execução</FormLabel>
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
                          date > new Date()
                        }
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
              name="result"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Resultado</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o resultado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Approved">Aprovado</SelectItem>
                      <SelectItem value="Rejected">Reprovado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="certificateUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL do Certificado</FormLabel>
                  <FormControl>
                    <Input placeholder="URL do certificado" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Temperatura</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: 23°C" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="humidity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Umidade</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: 65%" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="statusPostCalibration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status Pós-Calibração</FormLabel>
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
                      <SelectItem value="ApprovedForUse">Aprovado para Uso</SelectItem>
                      <SelectItem value="NeedsAdjustment">Necessita Ajuste</SelectItem>
                      <SelectItem value="Discard">Descartar</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="validationDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data de Validação</FormLabel>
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
                          date > new Date()
                        }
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
              name="maintenanceNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notas de Manutenção</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Informações sobre a manutenção do equipamento" 
                      className="resize-none" 
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
