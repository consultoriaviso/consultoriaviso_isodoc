
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { ClientFormData, SubscriptionPlan } from "@/types/client";

interface PlanSectionProps {
  form: UseFormReturn<ClientFormData>;
  plans: SubscriptionPlan[];
  selectedPlan: SubscriptionPlan | null;
}

export function PlanSection({ form, plans, selectedPlan }: PlanSectionProps) {
  const [planOpen, setPlanOpen] = useState(false);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Plano e Assinatura</CardTitle>
        <CardDescription>Configurações do plano de assinatura</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="plano"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Plano *</FormLabel>
                <FormControl>
                  <select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    className="h-10 px-3 py-2 rounded-md border bg-background"
                  >
                    <option value="" disabled>Selecione um plano</option>
                    {plans.map((plan) => (
                      <option key={plan.id} value={plan.nome}>
                        {plan.nome} - {plan.usuarios_inclusos} usuários - R$ {plan.preco_mensal}
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="data_vencimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Vencimento *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        {selectedPlan && (
          <div className="p-4 bg-muted rounded">
            <h4 className="font-medium mb-2">Detalhes do Plano Selecionado:</h4>
            <p className="text-sm text-muted-foreground mb-1">
              <strong>Usuários liberados:</strong> {selectedPlan.usuarios_inclusos}
            </p>
            <p className="text-sm text-muted-foreground mb-1">
              <strong>Valor mensal:</strong> R$ {selectedPlan.preco_mensal}
            </p>
            <p className="text-sm text-muted-foreground">
              <strong>Descrição:</strong> {selectedPlan.descricao}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
