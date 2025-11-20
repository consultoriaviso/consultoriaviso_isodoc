
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  SupplierCategory, 
  SupplierStandard, 
  SUPPLIER_CATEGORY_LABELS,
  SUPPLIER_STANDARD_LABELS 
} from "@/types/multi-standard-supplier";

interface SupplierCategorySelectorProps {
  selectedCategory: SupplierCategory;
  applicableStandards: SupplierStandard[];
  onChange: (category: SupplierCategory) => void;
  disabled?: boolean;
}

export const SupplierCategorySelector: React.FC<SupplierCategorySelectorProps> = ({
  selectedCategory,
  applicableStandards,
  onChange,
  disabled = false
}) => {
  // Determinar categorias disponíveis baseadas nas normas selecionadas
  const getAvailableCategories = (): SupplierCategory[] => {
    if (applicableStandards.length === 0) return [];
    
    if (applicableStandards.length > 1) {
      return ['integrated'];
    }
    
    const standard = applicableStandards[0];
    switch (standard) {
      case 'ISO_9001': return ['quality'];
      case 'ISO_14001': return ['environmental'];
      case 'ISO_45001': return ['safety'];
      default: return ['quality'];
    }
  };

  const availableCategories = getAvailableCategories();

  // Auto-selecionar categoria quando há apenas uma opção
  React.useEffect(() => {
    if (availableCategories.length === 1 && selectedCategory !== availableCategories[0]) {
      onChange(availableCategories[0]);
    }
  }, [availableCategories, selectedCategory, onChange]);

  const getCategoryDescription = (category: SupplierCategory) => {
    switch (category) {
      case 'quality':
        return 'Fornecedores focados em conformidade com requisitos de qualidade ISO 9001';
      case 'environmental':
        return 'Fornecedores com impacto ambiental significativo, sujeitos à ISO 14001';
      case 'safety':
        return 'Fornecedores de serviços/produtos relacionados à segurança ocupacional ISO 45001';
      case 'integrated':
        return 'Fornecedores críticos sujeitos a múltiplas normas de gestão';
      default:
        return '';
    }
  };

  if (availableCategories.length === 0) {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">Categoria do Fornecedor</Label>
        <p className="text-sm text-gray-500">
          Selecione as normas aplicáveis primeiro para determinar a categoria
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Categoria do Fornecedor *</Label>
      
      {availableCategories.length === 1 ? (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Badge className="bg-blue-100 text-blue-800">
              {SUPPLIER_CATEGORY_LABELS[availableCategories[0]]}
            </Badge>
            <span className="text-sm text-gray-600">
              (Definida automaticamente)
            </span>
          </div>
          <p className="text-xs text-gray-500">
            {getCategoryDescription(availableCategories[0])}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <Select
            value={selectedCategory}
            onValueChange={onChange}
            disabled={disabled}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione a categoria" />
            </SelectTrigger>
            <SelectContent>
              {availableCategories.map((category) => (
                <SelectItem key={category} value={category}>
                  <div className="flex flex-col">
                    <span>{SUPPLIER_CATEGORY_LABELS[category]}</span>
                    <span className="text-xs text-gray-500">
                      {getCategoryDescription(category)}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-1">
        <p className="text-xs font-medium text-gray-600">Normas aplicáveis:</p>
        <div className="flex flex-wrap gap-1">
          {applicableStandards.map((standard) => (
            <Badge 
              key={standard} 
              variant="outline" 
              className="text-xs"
            >
              {SUPPLIER_STANDARD_LABELS[standard]}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
};
