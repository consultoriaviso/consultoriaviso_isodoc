
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FormLabel } from "@/components/ui/form";
import { NonConformity } from "@/types/non-conformity";
import { User } from "@/types/non-conformity";

interface EffectivenessFormProps {
  nonConformity: NonConformity;
  users: User[] | undefined;
  onSubmit: (values: {
    evaluation_description: string;
    responsible_id: string;
    conclusion_date: Date;
    is_effective: boolean;
  }) => Promise<void>;
}

export const EffectivenessForm = ({ nonConformity, users, onSubmit }: EffectivenessFormProps) => {
  const [evaluationDescription, setEvaluationDescription] = useState("");
  const [responsibleId, setResponsibleId] = useState("");
  const [conclusionDate, setConclusionDate] = useState<Date | undefined>(new Date());
  const [isEffective, setIsEffective] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!evaluationDescription || isEffective === null || !conclusionDate) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit({
        evaluation_description: evaluationDescription,
        responsible_id: responsibleId || users?.[0]?.id || "",
        conclusion_date: conclusionDate,
        is_effective: isEffective,
      });
      
      // Reset form fields
      setEvaluationDescription("");
      setResponsibleId("");
      setConclusionDate(new Date());
      setIsEffective(null);
    } catch (error) {
      console.error("Error adding effectiveness evaluation:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="border p-4 rounded-md space-y-4">
      <h3 className="text-lg font-medium">Avaliação de Eficácia</h3>
      
      <div className="space-y-2">
        <label className="text-sm">Descrição da Avaliação</label>
        <Textarea
          value={evaluationDescription}
          onChange={(e) => setEvaluationDescription(e.target.value)}
          placeholder="Descreva a avaliação de eficácia realizada"
          rows={4}
        />
      </div>
      
      <div className="space-y-2">
        <label className="text-sm">Data de Conclusão</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full justify-start text-left font-normal",
                !conclusionDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {conclusionDate ? format(conclusionDate, "dd/MM/yyyy") : "Selecione uma data"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={conclusionDate}
              onSelect={setConclusionDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm block mb-2">Resultado da Avaliação</label>
        <RadioGroup 
          value={isEffective === null ? undefined : isEffective ? "effective" : "ineffective"}
          onValueChange={(value) => setIsEffective(value === "effective")}
          className="flex space-x-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="effective" id="effective" />
            <FormLabel htmlFor="effective" className="font-normal">Eficaz</FormLabel>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="ineffective" id="ineffective" />
            <FormLabel htmlFor="ineffective" className="font-normal">Não Eficaz</FormLabel>
          </div>
        </RadioGroup>
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button 
          onClick={handleSubmit}
          disabled={isSubmitting || !evaluationDescription || isEffective === null}
        >
          Concluir Avaliação
        </Button>
      </div>
    </div>
  );
};
