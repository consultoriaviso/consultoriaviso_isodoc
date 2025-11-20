
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, AlertTriangle, FileCheck, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Employee, CompetenceStatus, Certificate } from "@/types/competence";
import { EmployeeDialog } from "./EmployeeDialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/providers/AuthProvider";

export function EmployeesList() {
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const { session } = useAuth();
  const clientId = (session as any)?.client_id as string | undefined;

  const { data: employees, isLoading, refetch } = useQuery({
    queryKey: ["employees", clientId],
    queryFn: async () => {
      // Fetch employees without the awareness fields that don't exist yet
      const { data: employeesData, error: employeesError } = await supabase
        .from("employees")
        .select("*")
        .eq("client_id", clientId)
        .order("name");

      if (employeesError) {
        console.error("Erro ao buscar funcionários:", employeesError);
        return [];
      }

      console.log("Dados dos funcionários brutos:", employeesData);

      // Fetch function names and skills for each employee
      const employeesWithDetails = await Promise.all(
        (employeesData || []).map(async (employee) => {
          // Get function name if functionId exists
          let functionName = "";
          if (employee.function_id) {
            const { data: profileData } = await supabase
              .from("competence_profiles")
              .select("function_name")
              .eq("id", employee.function_id)
              .single();
            
            functionName = profileData?.function_name || "";
          }

          // Get employee skills
          const { data: skillsData, error: skillsError } = await supabase
            .from("employee_skills")
            .select("*")
            .eq("employee_id", employee.id);

          if (skillsError) {
            console.error("Erro ao buscar habilidades:", skillsError);
          }

          // Get employee certificates
          const { data: certificatesData, error: certificatesError } = await supabase
            .from("employee_certificates")
            .select("*")
            .eq("employee_id", employee.id);

          if (certificatesError) {
            console.error("Erro ao buscar certificados:", certificatesError);
          }

          // Get external certifications
          const { data: externalCertData, error: externalCertError } = await supabase
            .from("employee_certifications")
            .select("*")
            .eq("employee_id", employee.id);

          if (externalCertError) {
            console.error("Erro ao buscar certificações externas:", externalCertError);
          }

          // Convert certificates to our TypeScript type
          const certificates = certificatesData?.map(cert => ({
            id: cert.id,
            name: cert.name,
            type: cert.type,
            fileUrl: cert.file_url,
            uploadDate: new Date(cert.upload_date),
            relatedSkill: cert.related_skill,
            verificationStatus: cert.verification_status
          })) || [];

          // Convert external certifications
          const externalCertifications = externalCertData?.map(cert => ({
            id: cert.id,
            employeeId: cert.employee_id,
            certificationName: cert.certification_name,
            certificationNumber: cert.certification_number,
            issuingBody: cert.issuing_body,
            issueDate: new Date(cert.issue_date),
            expiryDate: cert.expiry_date ? new Date(cert.expiry_date) : undefined,
            fileUrl: cert.file_url,
            status: cert.status,
            relatedLegalRequirement: cert.related_legal_requirement,
            createdAt: new Date(cert.created_at),
            updatedAt: new Date(cert.updated_at),
          })) || [];

          // Convert to our TypeScript type with default awareness values
          return {
            id: employee.id,
            name: employee.name,
            functionId: employee.function_id,
            functionName,
            competenceStatus: employee.competence_status as CompetenceStatus,
            educationLevel: employee.education_level,
            currentSkills: skillsData?.map(skill => ({
              id: skill.id,
              skillName: skill.skill_name,
              level: skill.level
            })) || [],
            certificates,
            externalCertifications,
            // Default awareness values until database is updated
            awareness9001Status: 'pending',
            awareness14001Status: 'pending',
            awareness45001Status: 'pending',
            createdAt: new Date(employee.created_at),
            updatedAt: new Date(employee.updated_at)
          } as Employee;
        })
      );

      return employeesWithDetails;
    }
  , enabled: !!clientId });

  const handleAddEmployee = () => {
    setSelectedEmployee(null);
    setEmployeeDialogOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEmployeeDialogOpen(true);
  };

  const handleEmployeeSaved = () => {
    setEmployeeDialogOpen(false);
    refetch();
  };

  const getStatusColor = (status: CompetenceStatus) => {
    switch (status) {
      case "Competent":
        return "bg-green-100 text-green-800";
      case "Partial":
        return "bg-amber-100 text-amber-800";
      case "NotCompetent":
        return "bg-rose-100 text-rose-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const translateStatus = (status: CompetenceStatus) => {
    switch (status) {
      case "Competent": return "Competente";
      case "Partial": return "Parcial";
      case "NotCompetent": return "Não Competente";
      default: return status;
    }
  };

  const getAwarenessStatus = (employee: Employee) => {
    const iso9001Status = employee.awareness9001Status || 'pending';
    const iso14001Status = employee.awareness14001Status || 'pending';
    const iso45001Status = employee.awareness45001Status || 'pending';
    
    const completedCount = [iso9001Status, iso14001Status, iso45001Status].filter(status => status === 'completed').length;
    const expiredCount = [iso9001Status, iso14001Status, iso45001Status].filter(status => status === 'expired').length;
    
    if (completedCount === 3) {
      return {
        icon: <CheckCircle className="h-4 w-4 text-green-500" />,
        text: "Completa (3/3)",
        tooltip: "Conscientização de todas as normas concluída"
      };
    }
    
    if (expiredCount > 0) {
      return {
        icon: <AlertTriangle className="h-4 w-4 text-red-500" />,
        text: `${expiredCount} vencida(s)`,
        tooltip: `${expiredCount} conscientização(ões) vencida(s)`
      };
    }
    
    return {
      icon: <AlertTriangle className="h-4 w-4 text-amber-500" />,
      text: `${completedCount}/3 completas`,
      tooltip: `${completedCount} de 3 conscientizações concluídas`
    };
  };

  const getCertificationStatus = (employee: Employee) => {
    const totalCertifications = (employee.certificates?.length || 0) + (employee.externalCertifications?.length || 0);
    
    if (totalCertifications === 0) {
      return {
        icon: <AlertTriangle className="h-4 w-4 text-amber-500" />,
        text: "Sem documentos",
        tooltip: "Colaborador não possui nenhum documento comprobatório"
      };
    }

    // Check for expired external certifications
    const expiredCertifications = employee.externalCertifications?.filter(cert => 
      cert.expiryDate && cert.expiryDate < new Date()
    ).length || 0;

    if (expiredCertifications > 0) {
      return {
        icon: <AlertTriangle className="h-4 w-4 text-red-500" />,
        text: "Certificações vencidas",
        tooltip: `${expiredCertifications} certificação(ões) vencida(s)`
      };
    }

    // Check if education certificate exists
    const hasEducationCert = employee.certificates?.some(cert => cert.type === "education") || false;
    
    // Check if all skills have certificates
    const employeeSkillNames = employee.currentSkills.map(skill => skill.skillName);
    const certifiedSkills = employee.certificates
      ?.filter(cert => cert.type === "skill" && cert.relatedSkill)
      .map(cert => cert.relatedSkill) || [];
    
    const allSkillsCertified = employeeSkillNames.every(skillName => 
      certifiedSkills.includes(skillName)
    );

    if (!hasEducationCert) {
      return {
        icon: <AlertTriangle className="h-4 w-4 text-amber-500" />,
        text: "Falta escolaridade",
        tooltip: "Comprovante de escolaridade não encontrado"
      };
    }

    if (!allSkillsCertified && employee.currentSkills.length > 0) {
      return {
        icon: <AlertTriangle className="h-4 w-4 text-amber-500" />,
        text: "Faltam competências",
        tooltip: "Faltam comprovantes para algumas competências"
      };
    }

    return {
      icon: <FileCheck className="h-4 w-4 text-green-500" />,
      text: "Completo",
      tooltip: "Todos os documentos foram enviados"
    };
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Colaboradores</h2>
        <Button onClick={handleAddEmployee}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Colaborador
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : employees?.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <p className="mb-2 text-muted-foreground">Nenhum colaborador cadastrado.</p>
            <Button onClick={handleAddEmployee} variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Colaborador
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="bg-white rounded-md shadow overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Escolaridade</TableHead>
                <TableHead>Função</TableHead>
                <TableHead>Competências</TableHead>
                <TableHead>Conscientização</TableHead>
                <TableHead>Documentação</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees?.map((employee) => (
                <TableRow key={employee.id} onClick={() => handleEditEmployee(employee)} className="cursor-pointer">
                  <TableCell className="font-medium">{employee.name}</TableCell>
                  <TableCell>{employee.educationLevel || "Não especificado"}</TableCell>
                  <TableCell>{employee.functionName || "-"}</TableCell>
                  <TableCell>
                    {employee.currentSkills.length > 0 ? (
                      <span>{employee.currentSkills.length} competência(s)</span>
                    ) : (
                      <span className="text-muted-foreground">Nenhuma</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center">
                            {getAwarenessStatus(employee).icon}
                            <span className="ml-1 text-sm">{getAwarenessStatus(employee).text}</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{getAwarenessStatus(employee).tooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                  <TableCell>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center">
                            {getCertificationStatus(employee).icon}
                            <span className="ml-1 text-sm">{getCertificationStatus(employee).text}</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{getCertificationStatus(employee).tooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(employee.competenceStatus)}>
                      {translateStatus(employee.competenceStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditEmployee(employee);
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

      <EmployeeDialog
        open={employeeDialogOpen}
        onOpenChange={setEmployeeDialogOpen}
        employee={selectedEmployee}
        onClose={() => setEmployeeDialogOpen(false)}
        onSaved={handleEmployeeSaved}
      />
    </div>
  );
}
