
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { TreePine, Shield, Award } from "lucide-react";
import { Form } from "@/components/ui/form";
import { useMultiStandardChangeManagement } from "@/hooks/useMultiStandardChangeManagement";
import { BasicInfoTab } from "./tabs/BasicInfoTab";
import { StandardsTab, TEMPLATE_TO_CHANGE_TYPE, ApproverConfig } from "./tabs/StandardsTab";
import { AssessmentsTab } from "./tabs/AssessmentsTab";
import { ApprovalsTab } from "./tabs/ApprovalsTab";
import { ImplementationTab } from "./tabs/ImplementationTab";
import { convertApproversToSpecialized, convertSpecializedToApprovers } from "./utils/approverUtils";
import { 
  MultiStandardChangeRequest, 
  ChangeStandard
} from "@/types/multi-standard-change";

interface MultiStandardChangeDialogProps {
  changeId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

const CHANGE_STANDARDS: { value: ChangeStandard; label: string; icon: any; color: string }[] = [
  { value: 'ISO_9001', label: 'ISO 9001 - Qualidade', icon: Award, color: 'text-blue-600' },
  { value: 'ISO_14001', label: 'ISO 14001 - Ambiental', icon: TreePine, color: 'text-green-600' },
  { value: 'ISO_45001', label: 'ISO 45001 - SSO', icon: Shield, color: 'text-orange-600' }
];

export function MultiStandardChangeDialog({ changeId, isOpen, onClose }: MultiStandardChangeDialogProps) {
  const [activeTab, setActiveTab] = useState("basic");
  const [approvers, setApprovers] = useState<ApproverConfig[]>([]);
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);
  
  const { 
    changeRequests, 
    createChangeRequest, 
    updateChangeRequest, 
    generateCode,
    getTemplatesByStandards,
    getApproversByStandards,
    internalUsers,
    isCreating,
    isUpdating
  } = useMultiStandardChangeManagement();

  const existingChange = changeId ? changeRequests.find(cr => cr.id === changeId) : null;
  const isReadOnly = existingChange && existingChange.status !== 'Draft';

  const form = useForm<Partial<MultiStandardChangeRequest>>({
    defaultValues: existingChange || {
      code: generateCode(),
      title: "",
      proposer_name: "Usuário Atual",
      description: "",
      reason: "",
      intended_outcome: "",
      estimated_time_value: 1,
      estimated_time_unit: 'Days',
      applicable_standards: ['ISO_9001'],
      change_type: 'organizacional',
      environmental_assessment: {},
      safety_assessment: {},
      quality_assessment: {},
      specialized_approvers: [],
      evidences: [],
      traceability: ""
    }
  });

  const watchedStandards = form.watch("applicable_standards") || ['ISO_9001'];

  // Update form when existing change is loaded
  useEffect(() => {
    if (existingChange) {
      Object.keys(existingChange).forEach((key) => {
        form.setValue(key as any, (existingChange as any)[key]);
      });
      
      // Convert specialized approvers to approver configs
      if (existingChange.specialized_approvers) {
        const loadedApprovers = convertSpecializedToApprovers(existingChange.specialized_approvers);
        setApprovers(loadedApprovers);
      }
    }
  }, [existingChange, form]);

  // Get templates and approvers based on selected standards
  const availableTemplates = getTemplatesByStandards(watchedStandards);
  const availableApprovers = getApproversByStandards(watchedStandards);

  const onSubmit = async (data: Partial<MultiStandardChangeRequest>) => {
    try {
      // Validar aprovadores
      const validationErrors: string[] = [];
      
      for (const standard of watchedStandards) {
        const approver = approvers.find(a => a.standard === standard);
        if (!approver) {
          validationErrors.push(`Aprovador não definido para ${standard}`);
          continue;
        }
        
        if (approver.type === 'internal' && !approver.internal) {
          validationErrors.push(`Usuário interno não selecionado para ${standard}`);
        }
        
        if (approver.type === 'external') {
          if (!approver.external?.name || !approver.external?.company || !approver.external?.email) {
            validationErrors.push(`Dados do terceiro técnico incompletos para ${standard}`);
          } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(approver.external.email)) {
            validationErrors.push(`Email inválido para terceiro técnico em ${standard}`);
          }
        }
      }
      
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }

      // Convert approvers to specialized approvers format
      const specializedApprovers = convertApproversToSpecialized(approvers);

      const submitData = {
        ...data,
        specialized_approvers: specializedApprovers,
        status: changeId ? data.status : "Pending"
      };

      if (changeId) {
        await updateChangeRequest({ 
          id: changeId, 
          updates: submitData
        });
      } else {
        await createChangeRequest(submitData);
      }
      onClose();
    } catch (error) {
      console.error("Error saving change:", error);
    }
  };

  const handleStandardChange = (standards: ChangeStandard[]) => {
    form.setValue("applicable_standards", standards);
    
    // Reset assessments when standards change
    if (!standards.includes('ISO_14001')) {
      form.setValue("environmental_assessment", {});
    }
    if (!standards.includes('ISO_45001')) {
      form.setValue("safety_assessment", {});
    }
    if (!standards.includes('ISO_9001')) {
      form.setValue("quality_assessment", {});
    }

    // Atualizar aprovadores para manter apenas as normas selecionadas
    setApprovers(prev => prev.filter(a => standards.includes(a.standard)));
  };

  // Aplicação melhorada do template
  const applyTemplate = (templateId: string) => {
    const template = availableTemplates.find(t => t.id === templateId);
    if (template) {
      const templateNameLower = template.template_name.toLowerCase();
      const changeType = TEMPLATE_TO_CHANGE_TYPE[templateNameLower] || 'organizacional';
      
      form.setValue("change_type", changeType);
      setAppliedTemplateId(templateId);
      
      console.log(`Template aplicado: ${template.template_name} -> ${changeType}`);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {changeId ? (isReadOnly ? "Detalhes da Mudança" : "Editar Mudança") : "Nova Solicitação de Mudança Multi-Normas"}
          </DialogTitle>
          <div className="flex gap-2 mt-2">
            {watchedStandards.map(standard => {
              const stdInfo = CHANGE_STANDARDS.find(s => s.value === standard);
              return stdInfo ? (
                <Badge key={standard} variant="outline" className={stdInfo.color}>
                  <stdInfo.icon className="h-3 w-3 mr-1" />
                  {stdInfo.label}
                </Badge>
              ) : null;
            })}
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-5">
                <TabsTrigger value="basic">Básico</TabsTrigger>
                <TabsTrigger value="standards">Normas</TabsTrigger>
                <TabsTrigger value="assessments">Avaliações</TabsTrigger>
                <TabsTrigger value="approvals">Aprovações</TabsTrigger>
                <TabsTrigger value="implementation">Implementação</TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic">
                <BasicInfoTab control={form.control} isReadOnly={isReadOnly} />
              </TabsContent>
              
              <TabsContent value="standards">
                <StandardsTab
                  control={form.control}
                  watchedStandards={watchedStandards}
                  availableTemplates={availableTemplates}
                  availableApprovers={availableApprovers}
                  approvers={approvers}
                  appliedTemplateId={appliedTemplateId}
                  isReadOnly={isReadOnly}
                  onStandardChange={handleStandardChange}
                  onApproversChange={setApprovers}
                  onApplyTemplate={applyTemplate}
                />
              </TabsContent>

              <TabsContent value="assessments">
                <AssessmentsTab
                  form={form}
                  watchedStandards={watchedStandards}
                  isReadOnly={isReadOnly}
                />
              </TabsContent>
              
              <TabsContent value="approvals">
                <ApprovalsTab
                  approvers={approvers}
                  internalUsers={internalUsers}
                />
              </TabsContent>
              
              <TabsContent value="implementation">
                <ImplementationTab
                  control={form.control}
                  form={form}
                  isReadOnly={isReadOnly}
                />
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              {!isReadOnly && (
                <Button type="submit" disabled={isCreating || isUpdating}>
                  {isCreating || isUpdating ? "Salvando..." : (changeId ? "Atualizar" : "Criar Mudança")}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
