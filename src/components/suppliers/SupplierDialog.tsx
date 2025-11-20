
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMultiStandardSuppliers } from "@/hooks/useMultiStandardSuppliers";
import { MultiStandardSelector } from "./MultiStandardSelector";
import { SupplierCategorySelector } from "./SupplierCategorySelector";
import { EnvironmentalSupplierFields } from "./EnvironmentalSupplierFields";
import { SafetySupplierFields } from "./SafetySupplierFields";
import { 
  MultiStandardSupplier, 
  SupplierStandard, 
  SupplierCategory, 
  CriticalityLevel,
  EnvironmentalLicense,
  SafetyCertification,
  CRITICALITY_LEVEL_LABELS
} from "@/types/multi-standard-supplier";

interface SupplierDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier?: MultiStandardSupplier;
}

export const SupplierDialog: React.FC<SupplierDialogProps> = ({
  open,
  onOpenChange,
  supplier
}) => {
  const { createSupplier, updateSupplier, isCreating, isUpdating } = useMultiStandardSuppliers();
  
  // Estado do formulário
  const [formData, setFormData] = useState<Partial<MultiStandardSupplier>>({
    name: '',
    tax_id: '',
    type: 'Service',
    email: '',
    phone: '',
    responsible: '',
    location: '',
    applicable_standards: ['ISO_9001'],
    supplier_category: 'quality',
    criticality_level: 'medium',
    monitoring_frequency: 180,
    certifications: [],
    environmental_licenses: [],
    safety_certifications: [],
    legal_requirements: []
  });

  // Resetar formulário quando abre/fecha ou muda o fornecedor
  useEffect(() => {
    if (open) {
      if (supplier) {
        setFormData({
          ...supplier,
          applicable_standards: supplier.applicable_standards || ['ISO_9001'],
          supplier_category: supplier.supplier_category || 'quality',
          criticality_level: supplier.criticality_level || 'medium',
          monitoring_frequency: supplier.monitoring_frequency || 180
        });
      } else {
        setFormData({
          name: '',
          tax_id: '',
          type: 'Service',
          email: '',
          phone: '',
          responsible: '',
          location: '',
          applicable_standards: ['ISO_9001'],
          supplier_category: 'quality',
          criticality_level: 'medium',
          monitoring_frequency: 180,
          certifications: [],
          environmental_licenses: [],
          safety_certifications: [],
          legal_requirements: []
        });
      }
    }
  }, [open, supplier]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (supplier?.id) {
        await updateSupplier({
          id: supplier.id,
          updates: formData
        });
      } else {
        await createSupplier(formData);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Erro ao salvar fornecedor:', error);
    }
  };

  const updateField = (field: keyof MultiStandardSupplier, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isEnvironmentalSupplier = formData.applicable_standards?.includes('ISO_14001') || 
                                  formData.supplier_category === 'environmental';
  
  const isSafetySupplier = formData.applicable_standards?.includes('ISO_45001') || 
                          formData.supplier_category === 'safety';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {supplier ? 'Editar Fornecedor Multi-Standard' : 'Novo Fornecedor Multi-Standard'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Dados Básicos</TabsTrigger>
              <TabsTrigger value="standards">Normas & Categoria</TabsTrigger>
              <TabsTrigger value="environmental" disabled={!isEnvironmentalSupplier}>
                Ambiental
              </TabsTrigger>
              <TabsTrigger value="safety" disabled={!isSafetySupplier}>
                Segurança
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Nome do Fornecedor *</Label>
                      <Input
                        id="name"
                        value={formData.name || ''}
                        onChange={(e) => updateField('name', e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="tax_id">CNPJ/CPF *</Label>
                      <Input
                        id="tax_id"
                        value={formData.tax_id || ''}
                        onChange={(e) => updateField('tax_id', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="type">Tipo de Fornecedor</Label>
                      <Select
                        value={formData.type || 'Service'}
                        onValueChange={(value) => updateField('type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="RawMaterial">Matéria-prima</SelectItem>
                          <SelectItem value="Service">Serviço</SelectItem>
                          <SelectItem value="FinishedProduct">Produto Acabado</SelectItem>
                          <SelectItem value="Other">Outro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="responsible">Responsável</Label>
                      <Input
                        id="responsible"
                        value={formData.responsible || ''}
                        onChange={(e) => updateField('responsible', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">E-mail</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email || ''}
                        onChange={(e) => updateField('email', e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">Telefone</Label>
                      <Input
                        id="phone"
                        value={formData.phone || ''}
                        onChange={(e) => updateField('phone', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="location">Localização</Label>
                    <Input
                      id="location"
                      value={formData.location || ''}
                      onChange={(e) => updateField('location', e.target.value)}
                      placeholder="Cidade, Estado, País"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="standards" className="space-y-4">
              <Card>
                <CardContent className="pt-6 space-y-6">
                  <MultiStandardSelector
                    selectedStandards={formData.applicable_standards || []}
                    onChange={(standards) => updateField('applicable_standards', standards)}
                  />

                  <SupplierCategorySelector
                    selectedCategory={formData.supplier_category || 'quality'}
                    applicableStandards={formData.applicable_standards || []}
                    onChange={(category) => updateField('supplier_category', category)}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="criticality">Nível de Criticidade</Label>
                      <Select
                        value={formData.criticality_level || 'medium'}
                        onValueChange={(value: CriticalityLevel) => updateField('criticality_level', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(CRITICALITY_LEVEL_LABELS).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              <div className="flex items-center space-x-2">
                                <Badge 
                                  className={
                                    value === 'critical' ? 'bg-red-100 text-red-800' :
                                    value === 'high' ? 'bg-orange-100 text-orange-800' :
                                    value === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-green-100 text-green-800'
                                  }
                                >
                                  {label}
                                </Badge>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="monitoring_frequency">Frequência de Monitoramento (dias)</Label>
                      <Input
                        id="monitoring_frequency"
                        type="number"
                        min="30"
                        max="365"
                        value={formData.monitoring_frequency || 180}
                        onChange={(e) => updateField('monitoring_frequency', parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="environmental" className="space-y-4">
              {isEnvironmentalSupplier && (
                <EnvironmentalSupplierFields
                  licenses={formData.environmental_licenses || []}
                  onChange={(licenses) => updateField('environmental_licenses', licenses)}
                />
              )}
            </TabsContent>

            <TabsContent value="safety" className="space-y-4">
              {isSafetySupplier && (
                <SafetySupplierFields
                  certifications={formData.safety_certifications || []}
                  onChange={(certifications) => updateField('safety_certifications', certifications)}
                />
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isCreating || isUpdating}
            >
              {isCreating || isUpdating ? 'Salvando...' : supplier ? 'Atualizar' : 'Criar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
