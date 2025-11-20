
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Equipment, ISOStandard, EquipmentCategory, CriticalityByStandard, EnvironmentalEquipmentFields, SafetyEquipmentFields, EQUIPMENT_CATEGORIES_BY_STANDARD, CATEGORY_LABELS } from "@/types/calibration";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { StandardSelector } from "./StandardSelector";
import { CriticalitySelector } from "./CriticalitySelector";
import { EnvironmentalFields } from "./EnvironmentalFields";
import { SafetyFields } from "./SafetyFields";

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
  category: z.string().optional(),
  location: z.string().optional(),
  responsibleId: z.string().optional(),
  measurementRange: z.string().optional(),
  tolerance: z.string().optional(),
  calibrationFrequency: z.coerce.number().min(1, "Frequência deve ser maior que 0"),
  lastCalibrationDate: z.date().optional().nullable(),
  nextCalibrationDate: z.date().optional().nullable(),
});

export function EquipmentDialog({ open, onOpenChange, equipment, onClose, onSaved }: EquipmentDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicableStandards, setApplicableStandards] = useState<ISOStandard[]>(equipment?.applicable_standards || ['ISO_9001']);
  const [criticality, setCriticality] = useState<CriticalityByStandard>(equipment?.criticality_by_standard || { ISO_9001: 'medium' });
  const [environmentalFields, setEnvironmentalFields] = useState<EnvironmentalEquipmentFields>(equipment?.environmental_fields || {});
  const [safetyFields, setSafetyFields] = useState<SafetyEquipmentFields>(equipment?.safety_fields || {});
  
  const isEditing = !!equipment;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: equipment?.name || "",
      serialNumber: equipment?.serialNumber || "",
      category: equipment?.category || "",
      location: equipment?.location || "",
      responsibleId: equipment?.responsibleId || "",
      measurementRange: equipment?.measurementRange || "",
      tolerance: equipment?.tolerance || "",
      calibrationFrequency: equipment?.calibrationFrequency || 365,
      lastCalibrationDate: equipment?.lastCalibrationDate ? new Date(equipment.lastCalibrationDate) : null,
      nextCalibrationDate: equipment?.nextCalibrationDate ? new Date(equipment.nextCalibrationDate) : null,
    },
  });

  // Reset form when equipment changes
  useEffect(() => {
    if (equipment) {
      setApplicableStandards(equipment.applicable_standards || ['ISO_9001']);
      setCriticality(equipment.criticality_by_standard || { ISO_9001: 'medium' });
      setEnvironmentalFields(equipment.environmental_fields || {});
      setSafetyFields(equipment.safety_fields || {});
    } else {
      setApplicableStandards(['ISO_9001']);
      setCriticality({ ISO_9001: 'medium' });
      setEnvironmentalFields({});
      setSafetyFields({});
    }
  }, [equipment]);

  // Get available categories based on selected standards
  const availableCategories = applicableStandards.flatMap(standard => 
    EQUIPMENT_CATEGORIES_BY_STANDARD[standard] || []
  );

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (applicableStandards.length === 0) {
      toast.error("Selecione pelo menos uma norma aplicável");
      return;
    }

    setIsSubmitting(true);
    try {
      const equipmentData = {
        name: values.name,
        serial_number: values.serialNumber,
        category: values.category,
        location: values.location,
        responsible_id: values.responsibleId || null,
        measurement_range: values.measurementRange,
        tolerance: values.tolerance,
        calibration_frequency: values.calibrationFrequency,
        last_calibration_date: values.lastCalibrationDate ? values.lastCalibrationDate.toISOString() : null,
        next_calibration_date: values.nextCalibrationDate ? values.nextCalibrationDate.toISOString() : null,
        // Multi-standard fields - properly cast to Json type
        applicable_standards: applicableStandards,
        criticality_by_standard: criticality as any, // Cast to Json type
        environmental_fields: applicableStandards.includes('ISO_14001') ? environmentalFields as any : null,
        safety_fields: applicableStandards.includes('ISO_45001') ? safetyFields as any : null,
      };

      if (isEditing && equipment) {
        const { error } = await supabase
          .from("equipment")
          .update(equipmentData)
          .eq("id", equipment.id);

        if (error) throw error;
        toast.success("Equipamento atualizado com sucesso");
      } else {
        const { error } = await supabase
          .from("equipment")
          .insert(equipmentData);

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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Equipamento" : "Novo Equipamento"}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Basic info */}
          <div className="lg:col-span-2">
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

                <div className="grid grid-cols-2 gap-4">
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

                {/* Standards Selection */}
                <div className="space-y-4">
                  <StandardSelector
                    selectedStandards={applicableStandards}
                    onChange={setApplicableStandards}
                  />
                </div>

                {/* Category selection based on standards */}
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={availableCategories.length === 0}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma categoria" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableCategories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {CATEGORY_LABELS[category as EquipmentCategory]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="measurementRange"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Faixa de Medição</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: 0-100 kg" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tolerance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tolerância</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: ±0.5%" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="calibrationFrequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequência de Calibração (dias)*</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="lastCalibrationDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Última Calibração</FormLabel>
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

                  <FormField
                    control={form.control}
                    name="nextCalibrationDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Próxima Calibração</FormLabel>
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
          </div>

          {/* Right column - Standard-specific fields */}
          <div className="space-y-4">
            {/* Criticality by Standard */}
            <CriticalitySelector
              applicableStandards={applicableStandards}
              criticality={criticality}
              onChange={setCriticality}
            />

            {/* Environmental Fields (ISO 14001) */}
            {applicableStandards.includes('ISO_14001') && (
              <EnvironmentalFields
                fields={environmentalFields}
                onChange={setEnvironmentalFields}
              />
            )}

            {/* Safety Fields (ISO 45001) */}
            {applicableStandards.includes('ISO_45001') && (
              <SafetyFields
                fields={safetyFields}
                onChange={setSafetyFields}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
