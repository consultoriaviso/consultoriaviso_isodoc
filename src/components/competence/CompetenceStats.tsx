
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Award, Users, GraduationCap, AlertTriangle, Briefcase } from "lucide-react";

export function CompetenceStats() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["competence-stats"],
    queryFn: async () => {
      // Get total employees
      const { data: employees, error: employeesError } = await supabase
        .from("employees")
        .select("*");

      if (employeesError) throw employeesError;

      // Get competence profiles count
      const { data: profiles, error: profilesError } = await supabase
        .from("competence_profiles")
        .select("*");

      if (profilesError) throw profilesError;

      // Get training plans
      const { data: trainingPlans, error: trainingError } = await supabase
        .from("training_plans")
        .select("*");

      if (trainingError) throw trainingError;

      // Count employees by competence status
      const competentCount = employees.filter(e => e.competence_status === "Competent").length;
      const partialCount = employees.filter(e => e.competence_status === "Partial").length;
      const notCompetentCount = employees.filter(e => e.competence_status === "NotCompetent").length;

      // Count training plans by status
      const pendingTrainings = trainingPlans.filter(t => t.status === "Pending").length;
      const inProgressTrainings = trainingPlans.filter(t => t.status === "InProgress").length;
      const completedTrainings = trainingPlans.filter(t => t.status === "Completed").length;

      return {
        totalEmployees: employees.length,
        totalProfiles: profiles.length,
        totalTrainings: trainingPlans.length,
        competentEmployees: competentCount,
        partialEmployees: partialCount,
        notCompetentEmployees: notCompetentCount,
        pendingTrainings,
        inProgressTrainings,
        completedTrainings
      };
    }
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
        <CardContent className="p-4 flex items-start">
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-600">Colaboradores</p>
            <h3 className="text-2xl font-bold text-blue-800">
              {isLoading ? "..." : stats?.totalEmployees || 0}
            </h3>
            <p className="text-xs text-blue-600 mt-1">
              {isLoading ? "..." : `${stats?.competentEmployees || 0} Competentes`}
            </p>
          </div>
          <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-100">
        <CardContent className="p-4 flex items-start">
          <div className="flex-1">
            <p className="text-sm font-medium text-purple-600">Funções</p>
            <h3 className="text-2xl font-bold text-purple-800">
              {isLoading ? "..." : stats?.totalProfiles || 0}
            </h3>
            <p className="text-xs text-purple-600 mt-1">
              Perfis de competências
            </p>
          </div>
          <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
            <Briefcase className="h-6 w-6 text-purple-600" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
        <CardContent className="p-4 flex items-start">
          <div className="flex-1">
            <p className="text-sm font-medium text-emerald-600">Treinamentos</p>
            <h3 className="text-2xl font-bold text-emerald-800">
              {isLoading ? "..." : stats?.totalTrainings || 0}
            </h3>
            <p className="text-xs text-emerald-600 mt-1">
              {isLoading ? "..." : `${stats?.completedTrainings || 0} Concluídos`}
            </p>
          </div>
          <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-emerald-600" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100">
        <CardContent className="p-4 flex items-start">
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-600">Competências</p>
            <h3 className="text-2xl font-bold text-amber-800">
              {isLoading ? "..." : (stats?.competentEmployees || 0) + (stats?.partialEmployees || 0)}
            </h3>
            <p className="text-xs text-amber-600 mt-1">
              {isLoading ? "..." : `${stats?.partialEmployees || 0} Parciais`}
            </p>
          </div>
          <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center">
            <Award className="h-6 w-6 text-amber-600" />
          </div>
        </CardContent>
      </Card>

      {stats?.notCompetentEmployees > 0 && (
        <Card className="bg-gradient-to-br from-amber-50 to-red-50 border-amber-100 lg:col-span-4">
          <CardContent className="p-4 flex items-start">
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-600">Atenção</p>
              <h3 className="text-xl font-bold text-amber-800">
                {stats?.notCompetentEmployees} colaboradores sem a competência necessária
              </h3>
              <p className="text-xs text-amber-600 mt-1">
                Avalie a necessidade de treinamentos adicionais
              </p>
            </div>
            <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
