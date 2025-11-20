
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ApproverSelector } from "../ApproverSelector";
import { TreePine, Shield, Award } from "lucide-react";
import { Control } from "react-hook-form";
import { 
  MultiStandardChangeRequest, 
  ChangeStandard, 
  ChangeType,
  ChangeTypeTemplate,
  SpecializedApprover
} from "@/types/multi-standard-change";

const CHANGE_STANDARDS: { value: ChangeStandard; label: string; icon: any; color: string }[] = [
  { value: 'ISO_9001', label: 'ISO 9001 - Qualidade', icon: Award, color: 'text-blue-600' },
  { value: 'ISO_14001', label: 'ISO 14001 - Ambiental', icon: TreePine, color: 'text-green-600' },
  { value: 'ISO_45001', label: 'ISO 45001 - SSO', icon: Shield, color: 'text-orange-600' }
];

const CHANGE_TYPES: { value: ChangeType; label: string }[] = [
  { value: 'processo_produtivo', label: 'Processo Produtivo' },
  { value: 'organizacional', label: 'Organizacional' },
  { value: 'produto_servico', label: 'Produto/Serviço' },
  { value: 'layout_instalacoes', label: 'Layout/Instalações' },
  { value: 'introducao_quimicos', label: 'Introdução de Químicos' },
  { value: 'tecnologia', label: 'Tecnologia' },
  { value: 'procedimento', label: 'Procedimento' },
  { value: 'fornecedor', label: 'Fornecedor' }
];

const TEMPLATE_TO_CHANGE_TYPE: Record<string, ChangeType> = {
  'processo produtivo': 'processo_produtivo',
  'mudança organizacional': 'organizacional',
  'produto/serviço': 'produto_servico',
  'layout/instalações': 'layout_instalacoes',
  'introdução de químicos': 'introducao_quimicos',
  'tecnologia': 'tecnologia',
  'procedimento': 'procedimento',
  'fornecedor': 'fornecedor'
};

interface ApproverConfig {
  standard: ChangeStandard;
  type: 'internal' | 'external';
  internal?: string;
  external?: {
    name: string;
    company: string;
    email: string;
  };
}

interface StandardsTabProps {
  control: Control<Partial<MultiStandardChangeRequest>>;
  watchedStandards: ChangeStandard[];
  availableTemplates: ChangeTypeTemplate[];
  availableApprovers: SpecializedApprover[];
  approvers: ApproverConfig[];
  appliedTemplateId: string | null;
  isReadOnly: boolean;
  onStandardChange: (standards: ChangeStandard[]) => void;
  onApproversChange: (approvers: ApproverConfig[]) => void;
  onApplyTemplate: (templateId: string) => void;
}

export function StandardsTab({
  control,
  watchedStandards,
  availableTemplates,
  availableApprovers,
  approvers,
  appliedTemplateId,
  isReadOnly,
  onStandardChange,
  onApproversChange,
  onApplyTemplate
}: StandardsTabProps) {
  return (
    <div className="space-y-4 pt-4">
      <div>
        <FormLabel>Normas Aplicáveis</FormLabel>
        <div className="mt-2 space-y-2">
          {CHANGE_STANDARDS.map(standard => (
            <div key={standard.value} className="flex items-center space-x-2">
              <Checkbox
                checked={watchedStandards.includes(standard.value)}
                onCheckedChange={(checked: boolean) => {
                  const current = watchedStandards;
                  if (checked) {
                    onStandardChange([...current, standard.value]);
                  } else {
                    onStandardChange(current.filter(s => s !== standard.value));
                  }
                }}
                disabled={isReadOnly}
              />
              <standard.icon className={`h-4 w-4 ${standard.color}`} />
              <span>{standard.label}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Templates Disponíveis */}
      {availableTemplates.length > 0 && (
        <div className="border rounded p-4">
          <h3 className="font-medium mb-2">Templates Disponíveis</h3>
          <div className="space-y-2">
            {availableTemplates.map(template => (
              <div key={template.id} className="flex items-center justify-between p-2 bg-muted rounded">
                <div>
                  <div className="font-medium">{template.template_name}</div>
                  <div className="text-muted-foreground text-sm">
                    Normas: {template.applicable_standards.join(', ')}
                  </div>
                </div>
                <Button
                  type="button"
                  variant={appliedTemplateId === template.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => onApplyTemplate(template.id)}
                  disabled={isReadOnly}
                >
                  {appliedTemplateId === template.id ? "Aplicado" : "Aplicar Template"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tipo de Mudança */}
      <FormField
        control={control}
        name="change_type"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tipo de Mudança</FormLabel>
            <Select onValueChange={field.onChange} value={field.value} disabled={isReadOnly}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {CHANGE_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      
      {/* Sistema de Aprovadores */}
      <ApproverSelector
        standards={watchedStandards}
        availableApprovers={availableApprovers}
        approvers={approvers}
        onApproversChange={onApproversChange}
        isReadOnly={isReadOnly}
      />
    </div>
  );
}

export { TEMPLATE_TO_CHANGE_TYPE };
export type { ApproverConfig };
