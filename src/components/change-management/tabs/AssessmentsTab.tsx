
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { TreePine, Shield, Award } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { ChangeStandard, MultiStandardChangeRequest } from "@/types/multi-standard-change";

interface AssessmentsTabProps {
  form: UseFormReturn<Partial<MultiStandardChangeRequest>>;
  watchedStandards: ChangeStandard[];
  isReadOnly: boolean;
}

export function AssessmentsTab({ form, watchedStandards, isReadOnly }: AssessmentsTabProps) {
  return (
    <div className="space-y-4 pt-4">
      {watchedStandards.includes('ISO_14001') && (
        <div className="border rounded p-4">
          <div className="flex items-center gap-2 mb-3">
            <TreePine className="h-5 w-5 text-green-600" />
            <h3 className="font-medium">Avaliação Ambiental (ISO 14001)</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Novos Aspectos Ambientais</label>
              <Textarea 
                placeholder="Descreva os novos aspectos ambientais identificados..."
                onChange={(e) => {
                  const current = form.getValues("environmental_assessment") || {};
                  form.setValue("environmental_assessment", {
                    ...current,
                    new_aspects: e.target.value.split('\n').filter(a => a.trim())
                  });
                }}
                readOnly={isReadOnly}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                checked={
                  (form.getValues("environmental_assessment") ?? {}).significance_change ??
                  false
                }
                onCheckedChange={(checked: boolean) => {
                  const current = form.getValues("environmental_assessment") || {};
                  form.setValue("environmental_assessment", {
                    ...current,
                    significance_change: checked
                  });
                }}
                disabled={isReadOnly}
              />
              <label className="text-sm">Alteração na significância dos aspectos existentes</label>
            </div>
          </div>
        </div>
      )}

      {watchedStandards.includes('ISO_45001') && (
        <div className="border rounded p-4">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-5 w-5 text-orange-600" />
            <h3 className="font-medium">Avaliação de SSO (ISO 45001)</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Novos Perigos Identificados</label>
              <Textarea 
                placeholder="Descreva os novos perigos identificados..."
                onChange={(e) => {
                  const current = form.getValues("safety_assessment") || {};
                  form.setValue("safety_assessment", {
                    ...current,
                    new_hazards: e.target.value.split('\n').filter(h => h.trim())
                  });
                }}
                readOnly={isReadOnly}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Pessoas Expostas</label>
              <Input 
                type="number"
                placeholder="Número de pessoas expostas"
                onChange={(e) => {
                  const current = form.getValues("safety_assessment") || {};
                  form.setValue("safety_assessment", {
                    ...current,
                    exposed_people: parseInt(e.target.value) || 0
                  });
                }}
                readOnly={isReadOnly}
              />
            </div>
          </div>
        </div>
      )}

      {watchedStandards.includes('ISO_9001') && (
        <div className="border rounded p-4">
          <div className="flex items-center gap-2 mb-3">
            <Award className="h-5 w-5 text-blue-600" />
            <h3 className="font-medium">Avaliação de Qualidade (ISO 9001)</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Impacto nos Processos</label>
              <Textarea 
                placeholder="Descreva o impacto nos processos..."
                onChange={(e) => {
                  const current = form.getValues("quality_assessment") || {};
                  form.setValue("quality_assessment", {
                    ...current,
                    process_impact: e.target.value
                  });
                }}
                readOnly={isReadOnly}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Impacto na Conformidade do Produto</label>
              <Textarea 
                placeholder="Descreva o impacto na conformidade..."
                onChange={(e) => {
                  const current = form.getValues("quality_assessment") || {};
                  form.setValue("quality_assessment", {
                    ...current,
                    product_conformity: e.target.value
                  });
                }}
                readOnly={isReadOnly}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
