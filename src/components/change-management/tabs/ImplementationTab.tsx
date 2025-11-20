
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { Control, UseFormReturn } from "react-hook-form";
import { MultiStandardChangeRequest } from "@/types/multi-standard-change";
import { v4 as uuidv4 } from "uuid";

interface ImplementationTabProps {
  control: Control<Partial<MultiStandardChangeRequest>>;
  form: UseFormReturn<Partial<MultiStandardChangeRequest>>;
  isReadOnly: boolean;
}

export function ImplementationTab({ control, form, isReadOnly }: ImplementationTabProps) {
  return (
    <div className="space-y-4 pt-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={control}
          name="estimated_time_value"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tempo Estimado</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  {...field} 
                  onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                  readOnly={isReadOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={control}
          name="estimated_time_unit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Unidade</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={isReadOnly}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Days">Dias</SelectItem>
                  <SelectItem value="Weeks">Semanas</SelectItem>
                  <SelectItem value="Months">Meses</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={control}
        name="action_plan"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Plano de Ação</FormLabel>
            <FormControl>
              <Textarea {...field} className="min-h-[100px]" readOnly={isReadOnly} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="resources"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Recursos Necessários</FormLabel>
            <FormControl>
              <Textarea {...field} readOnly={isReadOnly} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="traceability"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Rastreabilidade</FormLabel>
            <FormControl>
              <Textarea {...field} readOnly={isReadOnly} placeholder="Como garantir rastreabilidade desta mudança?" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Evidências com gerenciamento melhorado */}
      <div className="border rounded p-4">
        <FormLabel className="mb-2">Evidências</FormLabel>
        <div className="space-y-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              const currentEvidences = form.getValues("evidences") || [];
              const newEvidence = {
                id: uuidv4(),
                description: "",
                uploaded_at: new Date().toISOString(),
                uploaded_by: "Usuário Atual",
              };
              form.setValue("evidences", [...currentEvidences, newEvidence]);
            }}
            disabled={isReadOnly}
          >
            Adicionar Evidência
          </Button>
          
          {(form.watch("evidences") || []).map((evidence: any, idx: number) => (
            <div key={evidence.id} className="flex gap-2 items-center">
              <Input
                value={evidence.description}
                onChange={(e) => {
                  const evidences = form.getValues("evidences") || [];
                  evidences[idx] = { ...evidences[idx], description: e.target.value };
                  form.setValue("evidences", evidences);
                }}
                className="w-60"
                readOnly={isReadOnly}
                placeholder="Descrição da evidência"
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => {
                  const evidences = form.getValues("evidences") || [];
                  form.setValue("evidences", evidences.filter((_, i) => i !== idx));
                }}
                disabled={isReadOnly}
              >
                <Trash className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
