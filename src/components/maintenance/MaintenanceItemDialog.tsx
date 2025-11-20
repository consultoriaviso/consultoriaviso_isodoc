
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MaintenanceItemType,
  MaintenancePeriodicityUnit,
  MaintenanceItem,
  ISOStandard,
  CriticalityByStandard,
  EquipmentType,
  EnvironmentalMaintenanceFields,
  SafetyMaintenanceFields,
  EQUIPMENT_CATEGORIES_BY_STANDARD,
  EQUIPMENT_TYPE_LABELS
} from "@/types/maintenance";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { maintenanceItemSchema, MaintenanceItemFormData } from "./schemas/maintenanceItemSchema";
import { BasicDetailsFields } from "./components/BasicDetailsFields";
import { EquipmentFields } from "./components/EquipmentFields";
import { SpaceFields } from "./components/SpaceFields";
import { MaintenanceSettings } from "./components/MaintenanceSettings";
import { MultiStandardSelector } from "./MultiStandardSelector";
import { CriticalityByStandardSelector } from "./CriticalityByStandardSelector";
import { EnvironmentalMaintenanceFieldsComponent } from "./EnvironmentalMaintenanceFields";
import { SafetyMaintenanceFieldsComponent } from "./SafetyMaintenanceFields";

interface MaintenanceItemDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (item: MaintenanceItem) => void;
  item?: MaintenanceItem;
  type?: MaintenanceItemType;
}

export function MaintenanceItemDialog({
  open,
  onClose,
  onSave,
  item,
  type = "Equipment"
}: MaintenanceItemDialogProps) {
  const [selectedType, setSelectedType] = useState<MaintenanceItemType>(item ? item.type : type);
  const [applicableStandards, setApplicableStandards] = useState<ISOStandard[]>(
    item?.applicable_standards || ['ISO_9001']
  );
  const [criticality, setCriticality] = useState<CriticalityByStandard>(
    item?.criticality_by_standard || { ISO_9001: 'medium' }
  );
  const [environmentalFields, setEnvironmentalFields] = useState<EnvironmentalMaintenanceFields>(
    item?.environmental_fields || {}
  );
  const [safetyFields, setSafetyFields] = useState<SafetyMaintenanceFields>(
    item?.safety_fields || {}
  );

  // Initialize the form with the correct schema based on item type
  const form = useForm<MaintenanceItemFormData>({
    resolver: zodResolver(maintenanceItemSchema),
    defaultValues: item ? {
      ...item,
      // Ensure periodicity is properly formatted
      periodicity: item.periodicity || { value: 30, unit: "Days" as MaintenancePeriodicityUnit }
    } : {
      name: "",
      type: selectedType,
      location: "",
      department: "",
      status: "Active",
      periodicity: { value: 30, unit: "Days" as MaintenancePeriodicityUnit },
      preventiveDescription: "",
      equipment_type: "general" as EquipmentType,
      // Equipment specific defaults
      ...(selectedType === "Equipment" ? {
        serialNumber: "",
        brand: "",
        model: "",
      } : {}),
      // Space specific defaults
      ...(selectedType === "Space" ? {
        area: undefined,
        floor: "",
        constructionType: "",
        constructionYear: undefined,
        materials: [],
      } : {})
    }
  });

  // Update form when item type changes
  useEffect(() => {
    if (selectedType !== form.getValues().type) {
      form.reset({
        ...form.getValues(),
        type: selectedType,
      });
    }
  }, [selectedType, form]);

  // Reset states when item changes
  useEffect(() => {
    if (item) {
      setApplicableStandards(item.applicable_standards || ['ISO_9001']);
      setCriticality(item.criticality_by_standard || { ISO_9001: 'medium' });
      setEnvironmentalFields(item.environmental_fields || {});
      setSafetyFields(item.safety_fields || {});
    } else {
      setApplicableStandards(['ISO_9001']);
      setCriticality({ ISO_9001: 'medium' });
      setEnvironmentalFields({});
      setSafetyFields({});
    }
  }, [item]);

  // Get available equipment types based on selected standards
  const availableEquipmentTypes = applicableStandards.flatMap(standard => 
    EQUIPMENT_CATEGORIES_BY_STANDARD[standard] || []
  );

  // Handle form submission
  const onSubmit = (data: MaintenanceItemFormData) => {
    // Ensure we have all required fields for MaintenanceItem
    const newItem = {
      ...data,
      id: item?.id || crypto.randomUUID(),
      name: data.name,
      type: data.type,
      status: data.status,
      nextMaintenanceDate: item?.nextMaintenanceDate || new Date().toISOString(),
      createdAt: item?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      // Multi-standard fields
      applicable_standards: applicableStandards,
      criticality_by_standard: criticality,
      equipment_type: data.equipment_type || 'general',
      environmental_fields: applicableStandards.includes('ISO_14001') ? environmentalFields : undefined,
      safety_fields: applicableStandards.includes('ISO_45001') ? safetyFields : undefined,
    } as MaintenanceItem;
    
    onSave(newItem);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {item ? "Editar" : "Adicionar"} {selectedType === "Equipment" ? "Equipamento" : "Espaço Físico"}
          </DialogTitle>
          <DialogDescription>
            Preencha os detalhes do {selectedType === "Equipment" ? "equipamento" : "espaço físico"} para gerenciar suas manutenções multi-standard.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Basic info */}
          <div className="lg:col-span-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {!item && (
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Item</FormLabel>
                        <Select
                          value={selectedType}
                          onValueChange={(value: MaintenanceItemType) => {
                            setSelectedType(value);
                            field.onChange(value);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Equipment">Equipamento</SelectItem>
                            <SelectItem value="Space">Espaço Físico</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                )}

                <Tabs defaultValue="details" className="w-full">
                  <TabsList className="grid grid-cols-3">
                    <TabsTrigger value="details">Detalhes</TabsTrigger>
                    <TabsTrigger value="standards">Normas</TabsTrigger>
                    <TabsTrigger value="maintenance">Manutenção</TabsTrigger>
                  </TabsList>

                  <TabsContent value="details" className="space-y-4 pt-4">
                    <BasicDetailsFields form={form} />
                    
                    {selectedType === "Equipment" ? (
                      <>
                        <EquipmentFields form={form} />
                        
                        {/* Equipment Type Selection */}
                        <FormField
                          control={form.control}
                          name="equipment_type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tipo de Equipamento</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                                disabled={availableEquipmentTypes.length === 0}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Selecione o tipo de equipamento" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {availableEquipmentTypes.map((equipmentType) => (
                                    <SelectItem key={equipmentType} value={equipmentType}>
                                      {EQUIPMENT_TYPE_LABELS[equipmentType]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      </>
                    ) : (
                      <SpaceFields form={form} />
                    )}
                  </TabsContent>

                  <TabsContent value="standards" className="space-y-4 pt-4">
                    <MultiStandardSelector
                      selectedStandards={applicableStandards}
                      onChange={setApplicableStandards}
                    />
                  </TabsContent>

                  <TabsContent value="maintenance" className="space-y-4 pt-4">
                    <MaintenanceSettings form={form} />
                  </TabsContent>
                </Tabs>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {item ? "Atualizar" : "Adicionar"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </div>

          {/* Right column - Standard-specific fields */}
          <div className="space-y-4">
            {/* Criticality by Standard */}
            <CriticalityByStandardSelector
              applicableStandards={applicableStandards}
              criticality={criticality}
              onChange={setCriticality}
            />

            {/* Environmental Fields (ISO 14001) */}
            {applicableStandards.includes('ISO_14001') && (
              <EnvironmentalMaintenanceFieldsComponent
                fields={environmentalFields}
                onChange={setEnvironmentalFields}
              />
            )}

            {/* Safety Fields (ISO 45001) */}
            {applicableStandards.includes('ISO_45001') && (
              <SafetyMaintenanceFieldsComponent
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
