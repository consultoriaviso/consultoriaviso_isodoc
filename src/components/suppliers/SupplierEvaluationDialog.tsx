
import { useAuth } from "@/providers/AuthProvider";
import { Supplier } from "@/types/supplier";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormControl, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ScoreCard } from "./evaluation/ScoreCard";
import { CriteriaScoring } from "./evaluation/CriteriaScoring";
import { useSupplierEvaluation } from "@/hooks/useSupplierEvaluation";

interface SupplierEvaluationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: Supplier;
  onSuccess?: () => void;
}

export function SupplierEvaluationDialog({
  open,
  onOpenChange,
  supplier,
  onSuccess
}: SupplierEvaluationDialogProps) {
  const { session } = useAuth();
  const { form, fields, finalScore, status, onSubmit } = useSupplierEvaluation(
    supplier, 
    onOpenChange,
    onSuccess
  );

  const handleSubmit = async (data: any) => {
    // Add the responsible_id from the session
    await onSubmit({
      ...data,
      responsible_id: session?.user_id
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Avaliar Fornecedor</DialogTitle>
          <DialogDescription>
            {supplier.name} - Última avaliação: {supplier.last_evaluation_date 
              ? format(new Date(supplier.last_evaluation_date), "dd/MM/yyyy", { locale: ptBR })
              : "Nunca avaliado"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Método de Avaliação</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o método" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Documentary">Documental</SelectItem>
                      <SelectItem value="SiteVisit">Visita Técnica</SelectItem>
                      <SelectItem value="SampleTest">Teste de Amostra</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <CriteriaScoring 
              control={form.control} 
              fields={fields} 
              supplier={supplier} 
            />

            <ScoreCard finalScore={finalScore} status={status} />

            <DialogFooter>
              <Button type="submit">
                Registrar Avaliação
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
