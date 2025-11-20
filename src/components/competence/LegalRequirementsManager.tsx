
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, BookOpen, Shield, Leaf } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LegalTrainingRequirement, Standard } from "@/types/competence";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import * as z from "zod";

const formSchema = z.object({
  requirementName: z.string().min(2, "Nome é obrigatório"),
  legalReference: z.string().min(2, "Referência legal é obrigatória"),
  standard: z.enum(["ISO_14001", "ISO_45001"]),
  recertificationPeriod: z.number().min(1, "Período deve ser maior que 0"),
  requiresExternalCertification: z.boolean(),
  description: z.string().optional(),
});

export function LegalRequirementsManager() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedStandard, setSelectedStandard] = useState<Standard | "all">("all");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requirementName: "",
      legalReference: "",
      standard: "ISO_45001",
      recertificationPeriod: 12,
      requiresExternalCertification: false,
      description: "",
    },
  });

  const { data: requirements, isLoading, refetch } = useQuery({
    queryKey: ["legal-training-requirements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("legal_training_requirements")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data.map(req => ({
        id: req.id,
        requirementName: req.requirement_name,
        legalReference: req.legal_reference,
        applicableFunctions: req.applicable_functions,
        recertificationPeriod: req.recertification_period,
        requiresExternalCertification: req.requires_external_certification,
        standard: req.standard as Standard,
        description: req.description,
        createdAt: new Date(req.created_at),
        updatedAt: new Date(req.updated_at),
      })) as LegalTrainingRequirement[];
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const { error } = await supabase
        .from("legal_training_requirements")
        .insert({
          requirement_name: values.requirementName,
          legal_reference: values.legalReference,
          standard: values.standard,
          recertification_period: values.recertificationPeriod,
          requires_external_certification: values.requiresExternalCertification,
          description: values.description,
          applicable_functions: [], // Pode ser expandido depois
        });

      if (error) throw error;

      toast.success("Requisito legal criado com sucesso");
      form.reset();
      setDialogOpen(false);
      refetch();
    } catch (error: any) {
      console.error("Erro ao criar requisito legal:", error);
      toast.error("Erro ao criar requisito legal");
    }
  };

  const getFilteredRequirements = () => {
    if (!requirements) return [];
    if (selectedStandard === "all") return requirements;
    return requirements.filter(req => req.standard === selectedStandard);
  };

  const getStandardIcon = (standard: Standard) => {
    switch (standard) {
      case "ISO_9001":
        return <BookOpen className="h-4 w-4" />;
      case "ISO_14001":
        return <Leaf className="h-4 w-4" />;
      case "ISO_45001":
        return <Shield className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  const getStandardColor = (standard: Standard) => {
    switch (standard) {
      case "ISO_9001":
        return "bg-blue-100 text-blue-800";
      case "ISO_14001":
        return "bg-green-100 text-green-800";
      case "ISO_45001":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const stats = {
    total: requirements?.length || 0,
    iso14001: requirements?.filter(r => r.standard === "ISO_14001").length || 0,
    iso45001: requirements?.filter(r => r.standard === "ISO_45001").length || 0,
    withCertification: requirements?.filter(r => r.requiresExternalCertification).length || 0,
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
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">requisitos legais</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ISO 14001</CardTitle>
            <Leaf className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.iso14001}</div>
            <p className="text-xs text-muted-foreground">ambientais</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ISO 45001</CardTitle>
            <Shield className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.iso45001}</div>
            <p className="text-xs text-muted-foreground">segurança e saúde</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Com Certificação</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.withCertification}</div>
            <p className="text-xs text-muted-foreground">externa obrigatória</p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Filters */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button 
            variant={selectedStandard === "all" ? "default" : "outline"} 
            size="sm"
            onClick={() => setSelectedStandard("all")}
          >
            Todos ({stats.total})
          </Button>
          <Button 
            variant={selectedStandard === "ISO_14001" ? "default" : "outline"} 
            size="sm"
            onClick={() => setSelectedStandard("ISO_14001")}
          >
            ISO 14001 ({stats.iso14001})
          </Button>
          <Button 
            variant={selectedStandard === "ISO_45001" ? "default" : "outline"} 
            size="sm"
            onClick={() => setSelectedStandard("ISO_45001")}
          >
            ISO 45001 ({stats.iso45001})
          </Button>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Requisito Legal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Novo Requisito Legal de Treinamento</DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="requirementName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Requisito*</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Operação de Caldeiras" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="legalReference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Referência Legal*</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: NR-13, NR-10, CONAMA 275" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="standard"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Norma Aplicável*</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="ISO_14001">ISO 14001 - Ambiental</SelectItem>
                          <SelectItem value="ISO_45001">ISO 45001 - SSO</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="recertificationPeriod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Período de Reciclagem (meses)*</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Descrição detalhada do requisito..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Salvar</Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Requirements Table */}
      <div className="bg-white rounded-md shadow overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Requisito</TableHead>
              <TableHead>Referência Legal</TableHead>
              <TableHead>Norma</TableHead>
              <TableHead>Reciclagem</TableHead>
              <TableHead>Certificação Externa</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getFilteredRequirements().map((requirement) => (
              <TableRow key={requirement.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{requirement.requirementName}</div>
                    {requirement.description && (
                      <div className="text-sm text-muted-foreground">
                        {requirement.description}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {requirement.legalReference}
                </TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    className={getStandardColor(requirement.standard)}
                  >
                    <div className="flex items-center gap-1">
                      {getStandardIcon(requirement.standard)}
                      {requirement.standard.replace("_", " ")}
                    </div>
                  </Badge>
                </TableCell>
                <TableCell>
                  {requirement.recertificationPeriod} meses
                </TableCell>
                <TableCell>
                  <Badge variant={requirement.requiresExternalCertification ? "default" : "secondary"}>
                    {requirement.requiresExternalCertification ? "Obrigatória" : "Não obrigatória"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm">
                    Editar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
