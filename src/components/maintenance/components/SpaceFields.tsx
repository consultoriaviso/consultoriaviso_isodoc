
import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MaintenanceItemFormData } from "../schemas/maintenanceItemSchema";
import { safeSelectValue } from "../utils/formUtils";

interface SpaceFieldsProps {
  form: UseFormReturn<MaintenanceItemFormData>;
}

export function SpaceFields({ form }: SpaceFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="area"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Área (m²)</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  placeholder="0" 
                  {...field}
                  value={field.value || ""}
                  onChange={e => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="floor"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Andar / Piso</FormLabel>
              <FormControl>
                <Input placeholder="Andar ou piso" {...field} value={field.value || ""} />
              </FormControl>
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="constructionYear"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ano de Construção</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  placeholder="Ano" 
                  {...field}
                  value={field.value || ""}
                  onChange={e => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="constructionType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Construção</FormLabel>
              <Select
                value={safeSelectValue(field.value)}
                onValueChange={(value) => field.onChange(value === "not_specified" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_specified">Não especificado</SelectItem>
                  <SelectItem value="Commercial">Comercial</SelectItem>
                  <SelectItem value="Industrial">Industrial</SelectItem>
                  <SelectItem value="Residential">Residencial</SelectItem>
                  <SelectItem value="Mixed">Uso Misto</SelectItem>
                  <SelectItem value="Other">Outro</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
