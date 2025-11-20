
import { useState, useEffect } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Partner, PartnerCommission } from '@/types/auth';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { safeSelectValue } from "../operational-processes/utils/selectUtils";

// Form schema
const formSchema = z.object({
  partner_id: z.string().min(1, "Parceiro é obrigatório"),
  client_id: z.string().min(1, "Cliente é obrigatório"),
  amount: z.string().min(1, "Valor é obrigatório"),
  percentage: z.string().min(1, "Porcentagem é obrigatória"),
  status: z.string().min(1, "Status é obrigatório"),
  subscription_id: z.string().min(1, "ID da assinatura é obrigatório"),
  reference_period: z.string().min(1, "Período de referência é obrigatório"),
});

type FormValues = z.infer<typeof formSchema>;

interface PartnerCommissionFormProps {
  commission: PartnerCommission | null;
  partners: Partner[];
  onSubmit: () => void;
  onCancel: () => void;
}

export const PartnerCommissionForm = ({
  commission,
  partners,
  onSubmit,
  onCancel,
}: PartnerCommissionFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [clients, setClients] = useState<{id: string, name: string}[]>([]);

  // Initialize form with either existing commission data or defaults
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: commission
      ? {
          partner_id: commission.partner_id,
          client_id: commission.client_id,
          amount: commission.amount.toString(),
          percentage: commission.percentage?.toString() || "30",
          status: commission.status || "pending",
          subscription_id: commission.subscription_id || "",
          reference_period: commission.reference_period || "",
        }
      : {
          partner_id: "",
          client_id: "",
          amount: "",
          percentage: "30",
          status: "pending",
          subscription_id: "",
          reference_period: new Date().toISOString().substring(0, 7), // YYYY-MM format
        },
  });

  // When partner selection changes, load associated clients
  const selectedPartnerId = form.watch('partner_id');
  
  useEffect(() => {
    if (selectedPartnerId) {
      fetchClients(selectedPartnerId);
    }
  }, [selectedPartnerId]);

  // Fetch clients associated with the selected partner
  const fetchClients = async (partnerId: string) => {
    try {
      // This would normally fetch clients from partner_leads where converted_to_client is true
      const { data, error } = await supabase
        .from('partner_leads')
        .select('id, name, company_name')
        .eq('partner_id', partnerId)
        .eq('converted_to_client', true);

      if (error) {
        console.error('Error fetching clients:', error);
        toast.error('Erro ao carregar clientes');
        return;
      }

      setClients(data.map(client => ({
        id: client.id,
        name: client.company_name || client.name
      })));
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast.error('Erro ao carregar clientes');
    }
  };

  const handleSubmit = async (values: FormValues) => {
    setIsLoading(true);
    try {
      const commissionData = {
        partner_id: values.partner_id,
        client_id: values.client_id,
        amount: parseFloat(values.amount),
        percentage: parseInt(values.percentage),
        status: values.status,
        subscription_id: values.subscription_id,
        reference_period: values.reference_period,
      };

      let error;
      if (commission) {
        // Update existing commission
        const result = await supabase
          .from('partner_commissions')
          .update(commissionData)
          .eq('id', commission.id);
        error = result.error;
      } else {
        // Create new commission
        const result = await supabase
          .from('partner_commissions')
          .insert([commissionData]);
        error = result.error;
      }

      if (error) {
        console.error('Error saving commission:', error);
        toast.error('Erro ao salvar comissão');
        return;
      }

      toast.success(`Comissão ${commission ? 'atualizada' : 'criada'} com sucesso!`);
      onSubmit();
    } catch (error) {
      console.error('Error saving commission:', error);
      toast.error('Erro ao salvar comissão');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="partner_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parceiro</FormLabel>
              <Select 
                value={safeSelectValue(field.value)}
                onValueChange={(value) => field.onChange(value === "not_specified" ? "" : value)}
                disabled={isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um parceiro" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="not_specified">Selecione um parceiro</SelectItem>
                  {partners.map((partner) => (
                    <SelectItem key={partner.id} value={partner.id}>
                      {partner.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="client_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cliente</FormLabel>
              <Select 
                value={safeSelectValue(field.value)}
                onValueChange={(value) => field.onChange(value === "not_specified" ? "" : value)}
                disabled={isLoading || !selectedPartnerId}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="not_specified">Selecione um cliente</SelectItem>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor</FormLabel>
              <FormControl>
                <Input
                  placeholder="0.00"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="percentage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Porcentagem</FormLabel>
              <FormControl>
                <Input
                  placeholder="30"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select
                value={safeSelectValue(field.value)}
                onValueChange={(value) => field.onChange(value === "not_specified" ? "pending" : value)}
                disabled={isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="not_specified">Selecione um status</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="paid">Pago</SelectItem>
                  <SelectItem value="canceled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="subscription_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>ID da Assinatura</FormLabel>
              <FormControl>
                <Input
                  placeholder="ID da Assinatura"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="reference_period"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Período de Referência (YYYY-MM)</FormLabel>
              <FormControl>
                <Input
                  placeholder="2023-01"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Salvando...' : commission ? 'Atualizar' : 'Criar'}
          </Button>
        </div>
      </form>
    </Form>
  );
};
