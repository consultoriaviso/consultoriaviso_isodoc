
import { UseFormReturn } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MaintenanceItemFormData } from "../schemas/maintenanceItemSchema";

interface MaintenanceSettingsProps {
  form: UseFormReturn<MaintenanceItemFormData>;
}

export function MaintenanceSettings({ form }: MaintenanceSettingsProps) {
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="status"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Status</FormLabel>
            <Select
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Ativo</SelectItem>
                <SelectItem value="UnderMaintenance">Em Manutenção</SelectItem>
                <SelectItem value="Obsolete">Obsoleto</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="periodicity.value"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Periodicidade</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  min="1"
                  {...field}
                  onChange={e => field.onChange(Number(e.target.value))}
                  value={field.value || 30}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="periodicity.unit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Unidade</FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a unidade" />
                </SelectTrigger>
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
      </div>

      <FormField
        control={form.control}
        name="preventiveDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Descrição da Manutenção Preventiva</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Descreva os procedimentos de manutenção preventiva..."
                className="min-h-[120px]"
                {...field}
                value={field.value || ""}
              />
            </FormControl>
            <FormDescription>
              Detalhe os procedimentos que devem ser executados regularmente.
            </FormDescription>
          </FormItem>
        )}
      />
    </div>
  );
}
