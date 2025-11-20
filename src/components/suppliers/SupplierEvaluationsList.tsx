
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SupplierEvaluation, Supplier, adaptSupplier, adaptSupplierEvaluation } from "@/types/supplier";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { 
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetClose
} from "@/components/ui/sheet";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Info, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function SupplierEvaluationsList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [openDetailSheet, setOpenDetailSheet] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<SupplierEvaluation | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const { data: evaluationsData = [], isLoading } = useQuery({
    queryKey: ["supplier_evaluations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("supplier_evaluations")
        .select("*")
        .order("date", { ascending: false });

      if (error) {
        console.error("Erro ao buscar avaliações:", error);
        return [];
      }
      return data || [];
    },
  });

  const { data: suppliersData = [] } = useQuery({
    queryKey: ["suppliers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("suppliers")
        .select("*");

      if (error) {
        console.error("Erro ao buscar fornecedores:", error);
        return [];
      }
      return data || [];
    },
  });

  const evaluations = evaluationsData.map(adaptSupplierEvaluation);
  const suppliers = suppliersData.map(adaptSupplier);

  const { data: profiles = [] } = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*");

      if (error) {
        console.error("Erro ao buscar perfis:", error);
        return [];
      }
      return data || [];
    },
  });

  const getSupplierName = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    return supplier ? supplier.name : "Desconhecido";
  };

  const getResponsibleName = (responsibleId: string) => {
    const profile = profiles.find(p => p.id === responsibleId);
    return profile ? profile.name : "Desconhecido";
  };

  const filteredEvaluations = evaluations.filter((evaluation) => {
    const supplierName = getSupplierName(evaluation.supplier_id);
    const matchesSearch = supplierName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || evaluation.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (evaluation: SupplierEvaluation) => {
    setSelectedEvaluation(evaluation);
    setSelectedSupplier(suppliers.find(s => s.id === evaluation.supplier_id) || null);
    setOpenDetailSheet(true);
  };

  const MethodBadge = ({ method }: { method: string }) => {
    let variant = "default";
    let label = "";
    
    switch (method) {
      case "Documentary":
        variant = "outline";
        label = "Documental";
        break;
      case "SiteVisit":
        variant = "secondary";
        label = "Visita Técnica";
        break;
      case "SampleTest":
        variant = "default";
        label = "Teste de Amostra";
        break;
    }
    
    return <Badge variant={variant as any}>{label}</Badge>;
  };

  const StatusBadge = ({ status }: { status: string }) => {
    let variant = "default";
    let label = "";
    
    switch (status) {
      case "Approved":
        variant = "success";
        label = "Aprovado";
        break;
      case "Conditional":
        variant = "warning";
        label = "Condicional";
        break;
      case "Rejected":
        variant = "destructive";
        label = "Rejeitado";
        break;
    }
    
    return <Badge variant={variant as any}>{label}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => navigate("/suppliers")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Input
            placeholder="Buscar fornecedor..."
            className="max-w-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={setStatusFilter}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="Approved">Aprovado</SelectItem>
            <SelectItem value="Conditional">Condicional</SelectItem>
            <SelectItem value="Rejected">Rejeitado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Pontuação</TableHead>
              <TableHead>Resultado</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead className="w-[80px]">Detalhes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Carregando avaliações...
                </TableCell>
              </TableRow>
            ) : filteredEvaluations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Nenhuma avaliação encontrada.
                </TableCell>
              </TableRow>
            ) : (
              filteredEvaluations.map((evaluation) => (
                <TableRow key={evaluation.id}>
                  <TableCell className="font-medium">{getSupplierName(evaluation.supplier_id)}</TableCell>
                  <TableCell>{format(new Date(evaluation.date), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                  <TableCell><MethodBadge method={evaluation.method} /></TableCell>
                  <TableCell>{evaluation.final_score.toFixed(1)}</TableCell>
                  <TableCell><StatusBadge status={evaluation.status} /></TableCell>
                  <TableCell>{getResponsibleName(evaluation.responsible_id || "")}</TableCell>
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => handleViewDetail(evaluation)}
                    >
                      <Info className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Sheet open={openDetailSheet} onOpenChange={setOpenDetailSheet}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Detalhes da Avaliação</SheetTitle>
            <SheetDescription>
              {selectedSupplier?.name} - {selectedEvaluation && format(new Date(selectedEvaluation.date), "dd/MM/yyyy", { locale: ptBR })}
            </SheetDescription>
          </SheetHeader>
          
          {selectedEvaluation && selectedSupplier && (
            <div className="mt-6 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Resultado</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Método:</span>
                    <MethodBadge method={selectedEvaluation.method} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Pontuação:</span>
                    <span className="font-bold">{selectedEvaluation.final_score.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Status:</span>
                    <StatusBadge status={selectedEvaluation.status} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Responsável:</span>
                    <span>{getResponsibleName(selectedEvaluation.responsible_id || "")}</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Pontuação por Critério</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {selectedEvaluation.scores.map((score, index) => {
                      const criterion = selectedSupplier.evaluation_criteria?.find(c => c.criterion === score.criterion);
                      return (
                        <div key={index} className="flex justify-between items-center py-2 border-b">
                          <div>
                            <div>{score.criterion}</div>
                            <div className="text-xs text-muted-foreground">
                              Peso: {criterion?.weight || 0}%
                            </div>
                          </div>
                          <div className="text-lg font-semibold">{score.score.toFixed(1)}</div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
              
              <SheetClose asChild>
                <Button className="w-full">Fechar</Button>
              </SheetClose>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
