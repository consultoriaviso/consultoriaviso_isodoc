
import { Supplier } from "@/types/supplier";
import { 
  FormField, 
  FormItem, 
  FormControl, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Control } from "react-hook-form";

interface CriteriaScoringProps {
  control: Control<any>;
  fields: any[];
  supplier: Supplier;
}

export function CriteriaScoring({ control, fields, supplier }: CriteriaScoringProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-md font-medium">Pontuação dos Critérios</h3>
      <p className="text-sm text-muted-foreground">
        Avalie cada critério com uma nota de 0 a 10
      </p>
      
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-center gap-4">
          <div className="flex-grow">
            <div className="flex justify-between">
              <FormLabel>{field.criterion}</FormLabel>
              <span className="text-xs text-muted-foreground">
                Peso: {supplier.evaluation_criteria?.[index]?.weight || 0}%
              </span>
            </div>
            <FormField
              control={control}
              name={`scores.${index}.score`}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="0"
                      max="10"
                      step="0.1"
                      placeholder="Nota (0-10)" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
