
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TrainingPlan, TrainingStatus, TrainingOrigin } from "@/types/competence";
import { TrainingPlanDialog } from "./TrainingPlanDialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export function TrainingPlansList() {
  const [trainingDialogOpen, setTrainingDialogOpen] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<TrainingPlan | null>(null);

  const { data: trainingPlans, isLoading, refetch } = useQuery({
    queryKey: ["training-plans"],
    queryFn: async () => {
      // Fetch training plans with additional data
      const { data: plansData, error: plansError } = await supabase
        .from("training_plans")
        .select("*")
        .order("planned_date", { ascending: false });

      if (plansError) throw plansError;

      // Get responsible user names and participants for each plan
      const trainingWithDetails = await Promise.all(
        plansData.map(async (plan) => {
          // Get responsible name
          let responsibleName = "";
          if (plan.responsible_id) {
            const { data: userData } = await supabase
              .from("profiles")
              .select("name")
              .eq("id", plan.responsible_id)
              .single();
            
            responsibleName = userData?.name || "";
          }

          // Get validation responsible name
          let validationResponsibleName = "";
          if (plan.validation_responsible_id) {
            const { data: validationUserData } = await supabase
              .from("profiles")
              .select("name")
              .eq("id", plan.validation_responsible_id)
              .single();
            
            validationResponsibleName = validationUserData?.name || "";
          }

          // Get participants (employee IDs)
          const { data: participantsData, error: participantsError } = await supabase
            .from("training_participants")
            .select("employee_id")
            .eq("training_plan_id", plan.id);

          if (participantsError) throw participantsError;

          // Convert to our TypeScript type
          return {
            id: plan.id,
            origin: plan.origin as TrainingOrigin,
            originId: plan.origin_id,
            targetSkill: plan.target_skill,
            actionType: plan.action_type,
            employees: participantsData.map(p => p.employee_id),
            responsibleId: plan.responsible_id,
            responsibleName,
            plannedDate: plan.planned_date ? new Date(plan.planned_date) : null,
            duration: plan.duration,
            executionDate: plan.execution_date ? new Date(plan.execution_date) : null,
            materialsUrls: plan.materials_urls,
            evidenceUrls: plan.evidence_urls,
            status: plan.status as TrainingStatus,
            evaluationMethod: plan.evaluation_method,
            evaluationResult: plan.evaluation_result,
            indicatorId: plan.indicator_id,
            validationResponsibleId: plan.validation_responsible_id,
            validationResponsibleName,
            closureDate: plan.closure_date ? new Date(plan.closure_date) : null,
            createdAt: new Date(plan.created_at),
            updatedAt: new Date(plan.updated_at)
          } as TrainingPlan;
        })
      );

      return trainingWithDetails;
    }
  });

  const handleAddTraining = () => {
    setSelectedTraining(null);
    setTrainingDialogOpen(true);
  };

  const handleEditTraining = (training: TrainingPlan) => {
    setSelectedTraining(training);
    setTrainingDialogOpen(true);
  };

  const handleTrainingSaved = () => {
    setTrainingDialogOpen(false);
    refetch();
  };

  const getStatusColor = (status: TrainingStatus) => {
    switch (status) {
      case "Pending":
        return "bg-blue-100 text-blue-800";
      case "InProgress":
        return "bg-amber-100 text-amber-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const translateStatus = (status: TrainingStatus) => {
    switch (status) {
      case "Pending": return "Pendente";
      case "InProgress": return "Em Andamento";
      case "Completed": return "Concluído";
      default: return status;
    }
  };

  const translateOrigin = (origin: TrainingOrigin) => {
    switch (origin) {
      case "NonConformity": return "Não Conformidade";
      case "Audit": return "Auditoria";
      case "Risks": return "Riscos";
      case "Indicators": return "Indicadores";
      case "Calibration": return "Calibração";
      case "NewProfile": return "Novo Perfil";
      case "Other": return "Outro";
      default: return origin;
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "-";
    return format(date, "dd/MM/yyyy");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Planos de Treinamento</h2>
        <Button onClick={handleAddTraining}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Treinamento
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : trainingPlans?.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <p className="mb-2 text-muted-foreground">Nenhum plano de treinamento cadastrado.</p>
            <Button onClick={handleAddTraining} variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Criar Treinamento
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="bg-white rounded-md shadow">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Competência Alvo</TableHead>
                <TableHead>Origem</TableHead>
                <TableHead>Data Planejada</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead>Participantes</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trainingPlans?.map((plan) => (
                <TableRow key={plan.id} onClick={() => handleEditTraining(plan)} className="cursor-pointer">
                  <TableCell className="font-medium">{plan.targetSkill}</TableCell>
                  <TableCell>{translateOrigin(plan.origin)}</TableCell>
                  <TableCell>{formatDate(plan.plannedDate)}</TableCell>
                  <TableCell>{plan.responsibleName || "-"}</TableCell>
                  <TableCell>
                    {Array.isArray(plan.employees) 
                      ? `${plan.employees.length} participante(s)` 
                      : "0 participantes"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(plan.status)}>
                      {translateStatus(plan.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditTraining(plan);
                      }}
                    >
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <TrainingPlanDialog
        open={trainingDialogOpen}
        onOpenChange={setTrainingDialogOpen}
        trainingPlan={selectedTraining}
        onClose={() => setTrainingDialogOpen(false)}
        onSaved={handleTrainingSaved}
      />
    </div>
  );
}
