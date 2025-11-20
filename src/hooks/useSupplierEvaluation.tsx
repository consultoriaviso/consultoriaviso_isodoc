
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Supplier, EvaluationStatus } from "@/types/supplier";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { mapMethodToDatabaseMethod } from "@/utils/supplierEvaluationUtils";

const evaluationSchema = z.object({
  method: z.enum(["Documentary", "SiteVisit", "SampleTest"]),
  scores: z.array(
    z.object({
      criterion: z.string(),
      score: z.coerce.number().min(0, "Nota não pode ser negativa").max(10, "Nota máxima é 10")
    })
  ),
});

export function useSupplierEvaluation(supplier: Supplier, onOpenChange: (open: boolean) => void, onSuccess?: () => void) {
  const [finalScore, setFinalScore] = useState<number>(0);
  const [status, setStatus] = useState<EvaluationStatus>("Approved");

  const form = useForm<z.infer<typeof evaluationSchema>>({
    resolver: zodResolver(evaluationSchema),
    defaultValues: {
      method: "Documentary",
      scores: [],
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "scores",
  });

  useEffect(() => {
    if (supplier?.evaluation_criteria) {
      const initialScores = supplier.evaluation_criteria.map(criterion => ({
        criterion: criterion.criterion,
        score: 0
      }));
      
      form.reset({
        method: "Documentary",
        scores: initialScores,
      });
    }
  }, [form, supplier]);

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name?.startsWith('scores')) {
        calculateScore();
      }
    });
    return () => subscription.unsubscribe();
  }, [form.watch]);

  const calculateScore = () => {
    if (!supplier.evaluation_criteria) return 0;
    
    let calculatedScore = 0;
    const scores = form.getValues().scores;
    
    supplier.evaluation_criteria.forEach((criterion, index) => {
      if (scores[index]) {
        const rawScore = scores[index].score;
        const scorePercentage = (rawScore / 10) * 100;
        calculatedScore += scorePercentage * (criterion.weight / 100);
      }
    });
    
    let newStatus: EvaluationStatus = "Approved";
    if (calculatedScore < 60) {
      newStatus = "Rejected";
    } else if (calculatedScore < 80) {
      newStatus = "Conditional";
    }
    
    setFinalScore(parseFloat(calculatedScore.toFixed(2)));
    setStatus(newStatus);
    
    return calculatedScore;
  };

  const onSubmit = async (data: z.infer<typeof evaluationSchema>) => {
    try {
      const now = new Date();
      const nextEvaluationDate = new Date(now);
      nextEvaluationDate.setDate(now.getDate() + supplier.evaluation_frequency);
      
      const databaseMethod = mapMethodToDatabaseMethod(data.method);
      
      const { data: evaluationData, error: evaluationError } = await supabase
        .from("supplier_evaluations")
        .insert({
          supplier_id: supplier.id,
          date: now.toISOString(),
          method: databaseMethod,
          scores: data.scores,
          final_score: finalScore,
          status: status,
          responsible_id: null, // This will be set in the main component
        })
        .select();

      if (evaluationError) throw evaluationError;

      const supplierStatus = status === "Rejected" ? "Suspended" : status;
      
      const { error: supplierError } = await supabase
        .from("suppliers")
        .update({
          status: supplierStatus,
          last_evaluation_date: now.toISOString(),
          next_evaluation_date: nextEvaluationDate.toISOString(),
        })
        .eq("id", supplier.id);

      if (supplierError) throw supplierError;

      toast.success("Avaliação de fornecedor realizada com sucesso");
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error: any) {
      console.error("Erro ao salvar avaliação:", error);
      toast.error(`Erro ao salvar avaliação: ${error.message}`);
    }
  };

  return {
    form,
    fields,
    finalScore,
    status,
    onSubmit
  };
}
