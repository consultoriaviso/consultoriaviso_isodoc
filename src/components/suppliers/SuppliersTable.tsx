
import React, { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Edit, FileText, MoreHorizontal } from "lucide-react";
import { SupplierDialog } from "./SupplierDialog";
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
import { useMultiStandardSuppliers } from "@/hooks/useMultiStandardSuppliers";
import { MultiStandardSupplier, SUPPLIER_STANDARD_LABELS, SUPPLIER_CATEGORY_LABELS } from "@/types/multi-standard-supplier";

export function SuppliersTable() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  
  const [editingSupplier, setEditingSupplier] = useState<MultiStandardSupplier | null>(null);
  const [openSupplierDialog, setOpenSupplierDialog] = useState(false);

  const { suppliers, isLoading, setFilters } = useMultiStandardSuppliers();

  // Update filters when search or filter values change
  React.useEffect(() => {
    setFilters({
      searchTerm: search || undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
      // Add type filter mapping if needed
    });
  }, [search, statusFilter, typeFilter, setFilters]);

  const handleEditSupplier = (supplier: MultiStandardSupplier) => {
    setEditingSupplier(supplier);
    setOpenSupplierDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "default";
      case "Conditional": return "outline";
      case "Rejected":
      case "Suspended": return "destructive";
      default: return "secondary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "UnderEvaluation": return "Em Avaliação";
      case "Approved": return "Aprovado";
      case "Conditional": return "Condicional";
      case "Rejected": return "Rejeitado";
      case "Suspended": return "Suspenso";
      default: return status;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "RawMaterial": return "Matéria Prima";
      case "Service": return "Serviço";
      case "FinishedProduct": return "Produto Acabado";
      case "Other": return "Outro";
      default: return type;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Buscar fornecedor..."
          className="max-w-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex space-x-2">
          <Select
            value={statusFilter}
            onValueChange={setStatusFilter}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="UnderEvaluation">Em Avaliação</SelectItem>
              <SelectItem value="Approved">Aprovado</SelectItem>
              <SelectItem value="Conditional">Condicional</SelectItem>
              <SelectItem value="Rejected">Rejeitado</SelectItem>
              <SelectItem value="Suspended">Suspenso</SelectItem>
            </SelectContent>
          </Select>
          
          <Select
            value={typeFilter}
            onValueChange={setTypeFilter}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="RawMaterial">Matéria Prima</SelectItem>
              <SelectItem value="Service">Serviço</SelectItem>
              <SelectItem value="FinishedProduct">Produto Acabado</SelectItem>
              <SelectItem value="Other">Outro</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>CNPJ/CPF</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Normas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Última Avaliação</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  Carregando fornecedores...
                </TableCell>
              </TableRow>
            ) : suppliers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  Nenhum fornecedor encontrado.
                </TableCell>
              </TableRow>
            ) : (
              suppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">{supplier.name}</TableCell>
                  <TableCell>{supplier.tax_id}</TableCell>
                  <TableCell>{getTypeLabel(supplier.type)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {SUPPLIER_CATEGORY_LABELS[supplier.supplier_category]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {supplier.applicable_standards.map((standard) => (
                        <Badge 
                          key={standard} 
                          variant="secondary"
                          className="text-xs"
                        >
                          {standard.replace('_', ' ')}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(supplier.status)}>
                      {getStatusLabel(supplier.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {supplier.last_evaluation_date 
                      ? format(new Date(supplier.last_evaluation_date), "dd/MM/yyyy", { locale: ptBR })
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditSupplier(supplier)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditSupplier(supplier)}>
                          <FileText className="mr-2 h-4 w-4" />
                          Avaliar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingSupplier && (
        <SupplierDialog
          open={openSupplierDialog}
          onOpenChange={setOpenSupplierDialog}
          supplier={editingSupplier}
        />
      )}
    </div>
  );
}
