import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SupplierPerformance, Supplier, adaptSupplier } from "@/types/supplier";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";
import { useNavigate } from "react-router-dom";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Plus, ArrowLeft } from "lucide-react";

const performanceSchema = z.object({
  supplier_id: z.string().min(1, "Fornecedor é obrigatório"),
  product_service: z.string().min(1, "Produto/Serviço é obrigatório"),
  quantity: z.coerce.number().min(0, "Quantidade não pode ser negativa"),
  compliant: z.boolean(),
  comments: z.string().optional(),
});

export function SupplierPerformanceList() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [search, setSearch] = useState("");
  const [compliantFilter, setCompliantFilter] = useState<string>("all");
  const [openDialog, setOpenDialog] = useState(false);
  
  const form = useForm<z.infer<typeof performanceSchema>>({
    resolver: zodResolver(performanceSchema),
    defaultValues: {
      supplier_id: "",
      product_service: "",
      quantity: 0,
      compliant: true,
      comments: "",
    },
  });

  const { data: performancesData = [], isLoading, refetch } = useQuery({
    queryKey: ["supplier_performances"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("supplier_performance")
        .select("*")
        .order("delivery_date", { ascending: false });

      if (error) {
        console.error("Erro ao buscar desempenhos:", error);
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

  const suppliers = suppliersData.map(adaptSupplier);
  const performances = performancesData;

  const getSupplierName = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    return supplier ? supplier.name : "Desconhecido";
  };

  const filteredPerformances = performances.filter((performance) => {
    const supplierName = getSupplierName(performance.supplier_id);
    const matchesSearch = 
      supplierName.toLowerCase().includes(search.toLowerCase()) || 
      performance.product_service.toLowerCase().includes(search.toLowerCase());
    
    const matchesCompliant = 
      compliantFilter === "all" ? true :
      compliantFilter === "compliant" ? performance.compliant :
      !performance.compliant;
    
    return matchesSearch && matchesCompliant;
  });

  const onSubmit = async (data: z.infer<typeof performanceSchema>) => {
    try {
      const { error } = await supabase
        .from("supplier_performance")
        .insert([{
          supplier_id: data.supplier_id,
          product_service: data.product_service,
          quantity: data.quantity,
          compliant: data.compliant,
          comments: data.comments || null,
          created_by: session?.user_id
        }]);

      if (error) throw error;
      
      toast.success("Desempenho registrado com sucesso");
      form.reset({
        supplier_id: "",
        product_service: "",
        quantity: 0,
        compliant: true,
        comments: "",
      });
      setOpenDialog(false);
      refetch();
    } catch (error: any) {
      console.error("Erro ao registrar desempenho:", error);
      toast.error(`Erro ao registrar desempenho: ${error.message}`);
    }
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
            placeholder="Buscar fornecedor ou produto..."
            className="max-w-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex space-x-2">
          <Select
            value={compliantFilter}
            onValueChange={setCompliantFilter}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Conformidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="compliant">Conforme</SelectItem>
              <SelectItem value="noncompliant">Não Conforme</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={() => setOpenDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Registrar Entrega
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Produto/Serviço</TableHead>
              <TableHead>Quantidade</TableHead>
              <TableHead>Conformidade</TableHead>
              <TableHead>Observações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Carregando registros...
                </TableCell>
              </TableRow>
            ) : filteredPerformances.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Nenhum registro encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filteredPerformances.map((performance) => (
                <TableRow key={performance.id}>
                  <TableCell className="font-medium">{getSupplierName(performance.supplier_id)}</TableCell>
                  <TableCell>{format(new Date(performance.delivery_date), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                  <TableCell>{performance.product_service}</TableCell>
                  <TableCell>{performance.quantity}</TableCell>
                  <TableCell>
                    {performance.compliant ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <CheckCircle className="h-3.5 w-3.5 mr-1" />
                        Conforme
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                        <AlertCircle className="h-3.5 w-3.5 mr-1" />
                        Não Conforme
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{performance.comments || "-"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Entrega de Fornecedor</DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="supplier_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fornecedor</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o fornecedor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="product_service"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Produto/Serviço</FormLabel>
                    <FormControl>
                      <Input placeholder="Descrição do produto ou serviço" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="compliant"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Conforme</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="comments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Comentários adicionais" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="submit">Registrar</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
