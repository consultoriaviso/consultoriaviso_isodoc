
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, Calendar, FileText, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CertificationStatus, ExternalCertification } from "@/types/competence";

export function CertificationManager() {
  const [selectedFilter, setSelectedFilter] = useState<"all" | "expiring" | "expired">("all");

  const { data: certifications, isLoading } = useQuery({
    queryKey: ["external-certifications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employee_certifications")
        .select(`
          *,
          employees(name),
          legal_training_requirements(requirement_name, legal_reference)
        `)
        .order("expiry_date", { ascending: true });

      if (error) throw error;

      return data.map(cert => ({
        id: cert.id,
        employeeId: cert.employee_id,
        employeeName: cert.employees?.name || "",
        certificationName: cert.certification_name,
        certificationNumber: cert.certification_number,
        issuingBody: cert.issuing_body,
        issueDate: new Date(cert.issue_date),
        expiryDate: cert.expiry_date ? new Date(cert.expiry_date) : undefined,
        fileUrl: cert.file_url,
        status: cert.status as CertificationStatus,
        relatedLegalRequirement: cert.related_legal_requirement,
        legalRequirementName: cert.legal_training_requirements?.requirement_name,
        legalReference: cert.legal_training_requirements?.legal_reference,
        createdAt: new Date(cert.created_at),
        updatedAt: new Date(cert.updated_at),
      })) as (ExternalCertification & { 
        employeeName: string;
        legalRequirementName?: string;
        legalReference?: string;
      })[];
    }
  });

  const getFilteredCertifications = () => {
    if (!certifications) return [];

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    switch (selectedFilter) {
      case "expiring":
        return certifications.filter(cert => 
          cert.expiryDate && 
          cert.expiryDate <= thirtyDaysFromNow && 
          cert.expiryDate > now
        );
      case "expired":
        return certifications.filter(cert => 
          cert.expiryDate && cert.expiryDate <= now
        );
      default:
        return certifications;
    }
  };

  const getStatusColor = (status: CertificationStatus) => {
    switch (status) {
      case "valid":
        return "bg-green-100 text-green-800";
      case "expired":
        return "bg-red-100 text-red-800";
      case "pending_renewal":
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const translateStatus = (status: CertificationStatus) => {
    switch (status) {
      case "valid": return "Válida";
      case "expired": return "Vencida";
      case "pending_renewal": return "Renovação Pendente";
      default: return status;
    }
  };

  const getDaysUntilExpiry = (expiryDate?: Date) => {
    if (!expiryDate) return null;
    const now = new Date();
    const diffTime = expiryDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const stats = {
    total: certifications?.length || 0,
    valid: certifications?.filter(c => c.status === "valid").length || 0,
    expiring: certifications?.filter(c => {
      const days = getDaysUntilExpiry(c.expiryDate);
      return days !== null && days <= 30 && days > 0;
    }).length || 0,
    expired: certifications?.filter(c => c.status === "expired").length || 0,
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
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">certificações registradas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Válidas</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.valid}</div>
            <p className="text-xs text-muted-foreground">em conformidade</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencendo</CardTitle>
            <Calendar className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.expiring}</div>
            <p className="text-xs text-muted-foreground">próximos 30 dias</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencidas</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.expired}</div>
            <p className="text-xs text-muted-foreground">necessitam renovação</p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Filters */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button 
            variant={selectedFilter === "all" ? "default" : "outline"} 
            size="sm"
            onClick={() => setSelectedFilter("all")}
          >
            Todas ({stats.total})
          </Button>
          <Button 
            variant={selectedFilter === "expiring" ? "default" : "outline"} 
            size="sm"
            onClick={() => setSelectedFilter("expiring")}
          >
            Vencendo ({stats.expiring})
          </Button>
          <Button 
            variant={selectedFilter === "expired" ? "default" : "outline"} 
            size="sm"
            onClick={() => setSelectedFilter("expired")}
          >
            Vencidas ({stats.expired})
          </Button>
        </div>
        
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Nova Certificação
        </Button>
      </div>

      {/* Certifications Table */}
      <div className="bg-white rounded-md shadow overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Colaborador</TableHead>
              <TableHead>Certificação</TableHead>
              <TableHead>Órgão Emissor</TableHead>
              <TableHead>Requisito Legal</TableHead>
              <TableHead>Data de Validade</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getFilteredCertifications().map((cert) => {
              const daysUntilExpiry = getDaysUntilExpiry(cert.expiryDate);
              
              return (
                <TableRow key={cert.id}>
                  <TableCell className="font-medium">{cert.employeeName}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{cert.certificationName}</div>
                      {cert.certificationNumber && (
                        <div className="text-sm text-muted-foreground">
                          Nº {cert.certificationNumber}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{cert.issuingBody}</TableCell>
                  <TableCell>
                    {cert.legalReference && (
                      <div>
                        <div className="font-medium">{cert.legalReference}</div>
                        <div className="text-sm text-muted-foreground">
                          {cert.legalRequirementName}
                        </div>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {cert.expiryDate ? (
                      <div>
                        <div>{cert.expiryDate.toLocaleDateString("pt-BR")}</div>
                        {daysUntilExpiry !== null && (
                          <div className={`text-sm ${
                            daysUntilExpiry <= 0 ? "text-red-600" :
                            daysUntilExpiry <= 30 ? "text-amber-600" :
                            "text-muted-foreground"
                          }`}>
                            {daysUntilExpiry <= 0 
                              ? `Vencida há ${Math.abs(daysUntilExpiry)} dias`
                              : `${daysUntilExpiry} dias restantes`
                            }
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Sem validade</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(cert.status)}>
                      {translateStatus(cert.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm">
                        Editar
                      </Button>
                      {cert.fileUrl && (
                        <Button variant="outline" size="sm">
                          Ver Arquivo
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
