
import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ISOStandard, RiskCategory } from "@/types/multi-standard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CategorySelectorProps {
  standards: ISOStandard[];
  values: {
    category_iso_9001?: string;
    category_iso_14001?: string;
    category_iso_45001?: string;
  };
  onChange: (field: string, value: string) => void;
  disabled?: boolean;
}

export function CategorySelector({
  standards,
  values,
  onChange,
  disabled = false,
}: CategorySelectorProps) {
  const [categories, setCategories] = useState<Record<ISOStandard, RiskCategory[]>>({
    ISO_9001: [],
    ISO_14001: [],
    ISO_45001: [],
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('risk_categories_by_standard')
          .select('*')
          .order('category_name');

        if (error) throw error;

        const categorizedData = data.reduce((acc, category) => {
          const standard = category.standard as ISOStandard;
          if (!acc[standard]) acc[standard] = [];
          acc[standard].push({
            ...category,
            standard: standard, // Ensure it's typed as ISOStandard
          } as RiskCategory);
          return acc;
        }, {} as Record<ISOStandard, RiskCategory[]>);

        setCategories(categorizedData);
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast.error('Erro ao carregar categorias');
      }
    };

    fetchCategories();
  }, []);

  const standardLabels = {
    ISO_9001: "ISO 9001",
    ISO_14001: "ISO 14001", 
    ISO_45001: "ISO 45001",
  };

  return (
    <div className="space-y-4">
      <Label className="text-base font-medium">Categorias por Norma</Label>
      
      {standards.map((standard) => {
        const fieldName = `category_${standard.toLowerCase()}` as keyof typeof values;
        const standardCategories = categories[standard] || [];
        
        return (
          <div key={standard} className="space-y-2">
            <div className="flex items-center gap-2">
              <Label htmlFor={fieldName} className="text-sm font-medium">
                {standardLabels[standard]}
              </Label>
              <Badge variant="outline" className="text-xs">
                {standardCategories.length} categorias
              </Badge>
            </div>
            
            <Select
              value={values[fieldName] || ""}
              onValueChange={(value) => onChange(fieldName, value)}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder={`Selecione uma categoria para ${standardLabels[standard]}`} />
              </SelectTrigger>
              <SelectContent>
                {standardCategories.map((category) => (
                  <SelectItem key={category.id} value={category.category_name}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: category.color }}
                      />
                      <span>{category.category_name}</span>
                      {category.description && (
                        <span className="text-xs text-muted-foreground">
                          - {category.description}
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      })}
    </div>
  );
}
