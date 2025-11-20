
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Equipment, MaintenancePeriodicityUnit } from "@/types/maintenance";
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

interface EquipmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: Equipment | null;
  onClose: () => void;
  onSaved: () => void;
}

const formSchema = z.object({
  name: z.string().min(2, "Nome é obrigatório"),
  serialNumber: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  manufactureYear: z.coerce.number().min(1900).max(new Date().getFullYear()).optional(),
  department: z.string().optional(),
  location: z.string().optional(),
  preventiveDescription: z.string().optional(),
  maintenanceFrequency: z.coerce.number().min(1, "Frequência deve ser maior que 0"),
  periodicityValue: z.coerce.number().min(1, "Valor deve ser maior que 0"),
  periodicityUnit: z.enum(["Days", "Months", "Years"]),
  lastMaintenanceDate: z.date().optional().nullable(),
  nextMaintenanceDate: z.date(),
  status: z.enum(["Active", "UnderMaintenance", "Obsolete"]),
});

export function EquipmentDialog({ open, onOpenChange, equipment, onClose, onSaved }: EquipmentDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!equipment;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: equipment?.name || "",
      serialNumber: equipment?.serialNumber || "",
      brand: equipment?.brand || "",
      model: equipment?.model || "",
      manufactureYear: equipment?.manufactureYear || undefined,
      department: equipment?.department || "",
      location: equipment?.location || "",
      preventiveDescription: equipment?.preventiveDescription || "",
      maintenanceFrequency: equipment?.maintenanceFrequency || 90,
      periodicityValue: equipment?.periodicity?.value || 3,
      periodicityUnit: equipment?.periodicity?.unit || "Months",
      lastMaintenanceDate: equipment?.lastMaintenanceDate ? new Date(equipment.lastMaintenanceDate) : null,
      nextMaintenanceDate: equipment?.nextMaintenanceDate ? new Date(equipment.nextMaintenanceDate) : new Date(),
      status: equipment?.status || "Active",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);

    try {
      const equipmentData = {
        name: values.name,
        serial_number: values.serialNumber,
        brand: values.brand,
        model: values.model,
        manufacture_year: values.manufactureYear,
        department: values.department,
        location: values.location,
        preventive_description: values.preventiveDescription,
        maintenance_frequency: values.maintenanceFrequency,
        periodicity: {
          value: values.periodicityValue,
          unit: values.periodicityUnit
        },
        last_maintenance_date: values.lastMaintenanceDate ? values.lastMaintenanceDate.toISOString() : null,
        next_maintenance_date: values.nextMaintenanceDate.toISOString(),
        status: values.status,
      };

      if (isEditing && equipment) {
        const { error } = await supabase
          .from("maintenance_equipment")
          .update(equipmentData)
          .eq("id", equipment.id);

        if (error) throw error;
        toast.success("Equipamento atualizado com sucesso");
      } else {
        const { error } = await supabase
          .from("maintenance_equipment")
          .insert([equipmentData]);

        if (error) throw error;
        toast.success("Equipamento cadastrado com sucesso");
      }

      onSaved();
    } catch (error) {
      console.error("Erro ao salvar equipamento:", error);
      toast.error("Erro ao salvar equipamento");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Equipamento" : "Novo Equipamento"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Equipamento*</FormLabel>
                  <FormControl>
                    <Input placeholder="Digite o nome do equipamento" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="serialNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Série</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o número de série" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="manufactureYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ano de Fabricação</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="YYYY"
                        min="1900"
                        max={new Date().getFullYear()}
                        {...field}
                        value={field.value || ''}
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
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Marca</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite a marca" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Modelo</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o modelo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departamento</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o departamento" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Localização</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite a localização" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="preventiveDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição da Manutenção Preventiva</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Descreva os procedimentos para manutenção preventiva"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <FormField
                control={form.control}
                name="periodicityValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Periodicidade*</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="1" 
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="periodicityUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidade*</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Days">Dias</SelectItem>
                        <SelectItem value="Months">Meses</SelectItem>
                        <SelectItem value="Years">Anos</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="maintenanceFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequência (dias)*</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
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
                name="lastMaintenanceDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Última Manutenção</FormLabel>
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
                name="nextMaintenanceDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Próxima Manutenção*</FormLabel>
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
                        <SelectValue placeholder="Selecione um status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Active">Ativo</SelectItem>
                      <SelectItem value="UnderMaintenance">Em Manutenção</SelectItem>
                      <SelectItem value="Obsolete">Obsoleto</SelectItem>
                    </SelectContent>
                  </Select>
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
