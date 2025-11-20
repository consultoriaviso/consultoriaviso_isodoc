
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StandardType } from "@/types/indicator";

interface CategorySelectorProps {
  selectedStandards: StandardType[];
  category?: string;
  onCategoryChange: (category: string) => void;
  disabled?: boolean;
}

export function CategorySelector({
  selectedStandards,
  category,
  onCategoryChange,
  disabled = false
}: CategorySelectorProps) {
  const categories = {
    ISO_9001: [
      { value: "customer_satisfaction", label: "Satisfação do Cliente" },
      { value: "product_conformity", label: "Conformidade do Produto" },
      { value: "process_efficiency", label: "Eficiência de Processos" },
      { value: "supplier_performance", label: "Desempenho de Fornecedores" },
      { value: "system_effectiveness", label: "Eficácia do Sistema" },
    ],
    ISO_14001: [
      { value: "resource_consumption", label: "Consumo de Recursos" },
      { value: "emissions", label: "Emissões" },
      { value: "waste_management", label: "Gestão de Resíduos" },
      { value: "legal_compliance", label: "Conformidade Legal Ambiental" },
      { value: "environmental_performance", label: "Desempenho Ambiental" },
    ],
    ISO_45001: [
      { value: "accidents_incidents", label: "Acidentes e Incidentes" },
      { value: "occupational_diseases", label: "Doenças Ocupacionais" },
      { value: "safety_training", label: "Treinamentos de Segurança" },
      { value: "legal_compliance_sso", label: "Conformidade Legal SSO" },
      { value: "hazard_control", label: "Controle de Perigos" },
    ],
  };

  const getAvailableCategories = () => {
    const allCategories: Array<{value: string, label: string, standard: string}> = [];
    
    selectedStandards.forEach(standard => {
      categories[standard]?.forEach(cat => {
        allCategories.push({
          ...cat,
          standard: standard.replace('_', ' ')
        });
      });
    });
    
    return allCategories;
  };

  const availableCategories = getAvailableCategories();

  if (selectedStandards.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="category">Categoria do Indicador</Label>
      <Select value={category} onValueChange={onCategoryChange} disabled={disabled}>
        <SelectTrigger id="category">
          <SelectValue placeholder="Selecione uma categoria" />
        </SelectTrigger>
        <SelectContent>
          {availableCategories.map((cat) => (
            <SelectItem key={`${cat.standard}-${cat.value}`} value={cat.value}>
              {cat.label} ({cat.standard})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
