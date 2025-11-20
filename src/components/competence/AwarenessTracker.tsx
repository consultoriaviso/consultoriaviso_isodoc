
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle, Clock, Users, Plus, History } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AwarenessStatus, Standard, Employee } from "@/types/competence";
import { AwarenessRegistrationDialog } from "./AwarenessRegistrationDialog";
import { AwarenessHistory } from "./AwarenessHistory";

interface AwarenessData {
  employeeId: string;
  employeeName: string;
  functionName?: string;
  awareness9001Status: AwarenessStatus;
  awareness14001Status: AwarenessStatus;
  awareness45001Status: AwarenessStatus;
}

export function AwarenessTracker() {
  const [selectedStandard, setSelectedStandard] = useState<Standard>("ISO_9001");
  const [registrationDialogOpen, setRegistrationDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const { data: awarenessData, isLoading, refetch } = useQuery({
    queryKey: ["awareness-tracking"],
    queryFn: async () => {
      const { data: employees, error } = await supabase
        .from("employees")
        .select(`
          id,
          name,
          function_id
        `);

      if (error) {
        console.error("Erro ao buscar funcionários:", error);
        return [];
      }

      console.log("Dados dos funcionários:", employees);

      const employeesWithFunctions = await Promise.all(
        (employees || []).map(async (employee) => {
          let functionName = "";
          if (employee.function_id) {
            const { data: profileData } = await supabase
              .from("competence_profiles")
              .select("function_name")
              .eq("id", employee.function_id)
              .single();
            
            functionName = profileData?.function_name || "";
          }

          return {
            employeeId: employee.id,
            employeeName: employee.name,
            functionName,
            awareness9001Status: 'pending' as AwarenessStatus,
            awareness14001Status: 'pending' as AwarenessStatus,
            awareness45001Status: 'pending' as AwarenessStatus,
          } as AwarenessData;
        })
      );

      return employeesWithFunctions;
    }
  });

  const getStatusStats = (standard: Standard) => {
    if (!awarenessData) return { total: 0, completed: 0, pending: 0, expired: 0, expiringSoon: 0 };

    const total = awarenessData.length;
    // Por enquanto, todos os status são 'pending' até que as colunas sejam criadas
    const completed = 0;
    const pending = total;
    const expired = 0;
    const expiringSoon = 0;

    return { total, completed, pending, expired, expiringSoon };
  };

  const getStatusColor = (status: AwarenessStatus) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-amber-100 text-amber-800";
      case "expired":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const translateStatus = (status: AwarenessStatus) => {
    switch (status) {
      case "completed": return "Concluída";
      case "pending": return "Pendente";
      case "expired": return "Vencida";
      default: return status;
    }
  };

  const getStandardName = (standard: Standard) => {
    switch (standard) {
      case 'ISO_9001': return 'ISO 9001 - Qualidade';
      case 'ISO_14001': return 'ISO 14001 - Ambiental';
      case 'ISO_45001': return 'ISO 45001 - SSO';
      default: return standard;
    }
  };

  const stats9001 = getStatusStats("ISO_9001");
  const stats14001 = getStatusStats("ISO_14001");
  const stats45001 = getStatusStats("ISO_45001");

  const handleRegisterAwareness = (employee: AwarenessData) => {
    console.log("Registrando conscientização para:", employee.employeeName);
    setSelectedEmployee({
      id: employee.employeeId,
      name: employee.employeeName,
      functionName: employee.functionName,
      currentSkills: [],
      competenceStatus: 'NotCompetent',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    setRegistrationDialogOpen(true);
  };

  const handleViewHistory = (employee: AwarenessData) => {
    console.log("Visualizando histórico de:", employee.employeeName);
    setSelectedEmployee({
      id: employee.employeeId,
      name: employee.employeeName,
      functionName: employee.functionName,
      currentSkills: [],
      competenceStatus: 'NotCompetent',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    setHistoryDialogOpen(true);
  };

  const handleSaved = () => {
    console.log("Conscientização salva, atualizando dados...");
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ISO 9001 - Qualidade</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats9001.completed}</div>
            <p className="text-xs text-muted-foreground">de {stats9001.total} colaboradores</p>
            <Progress 
              value={stats9001.total > 0 ? (stats9001.completed / stats9001.total) * 100 : 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ISO 14001 - Ambiental</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats14001.completed}</div>
            <p className="text-xs text-muted-foreground">de {stats14001.total} colaboradores</p>
            <Progress 
              value={stats14001.total > 0 ? (stats14001.completed / stats14001.total) * 100 : 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ISO 45001 - SSO</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats45001.completed}</div>
            <p className="text-xs text-muted-foreground">de {stats45001.total} colaboradores</p>
            <Progress 
              value={stats45001.total > 0 ? (stats45001.completed / stats45001.total) * 100 : 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendentes Total</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {stats9001.pending + stats14001.pending + stats45001.pending}
            </div>
            <p className="text-xs text-muted-foreground">conscientizações pendentes</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tables */}
      <div className="w-full">
        <Tabs value={selectedStandard} onValueChange={(value) => setSelectedStandard(value as Standard)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="ISO_9001" className="cursor-pointer">ISO 9001 - Qualidade</TabsTrigger>
            <TabsTrigger value="ISO_14001" className="cursor-pointer">ISO 14001 - Ambiental</TabsTrigger>
            <TabsTrigger value="ISO_45001" className="cursor-pointer">ISO 45001 - SSO</TabsTrigger>
          </TabsList>
          
          {(['ISO_9001', 'ISO_14001', 'ISO_45001'] as Standard[]).map((standard) => (
            <TabsContent key={standard} value={standard} className="space-y-4 mt-4">
              <div className="bg-white rounded-md shadow overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Colaborador</TableHead>
                      <TableHead>Função</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data da Conscientização</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {awarenessData?.map((employee) => {
                      const statusField = standard === "ISO_9001" ? "awareness9001Status" : 
                                         standard === "ISO_14001" ? "awareness14001Status" : "awareness45001Status";
                      
                      return (
                        <TableRow key={`${employee.employeeId}-${standard}`}>
                          <TableCell className="font-medium">{employee.employeeName}</TableCell>
                          <TableCell>{employee.functionName || "-"}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor(employee[statusField])}>
                              {translateStatus(employee[statusField])}
                            </Badge>
                          </TableCell>
                          <TableCell>-</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleRegisterAwareness(employee)}
                                className="cursor-pointer"
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Registrar
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewHistory(employee)}
                                className="cursor-pointer"
                              >
                                <History className="h-4 w-4 mr-1" />
                                Histórico
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* Dialogs */}
      <AwarenessRegistrationDialog
        open={registrationDialogOpen}
        onOpenChange={setRegistrationDialogOpen}
        employee={selectedEmployee}
        onSaved={handleSaved}
      />

      <AwarenessHistory
        open={historyDialogOpen}
        onOpenChange={setHistoryDialogOpen}
        employee={selectedEmployee}
      />
    </div>
  );
}
