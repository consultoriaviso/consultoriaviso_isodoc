
import { useState } from "react";
import { format } from "date-fns";
import { ArrowUpDown, MoreHorizontal, Plus, Search, Wrench, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Equipment, MaintenanceItemType, Space } from "@/types/maintenance";
import { Badge } from "@/components/ui/badge";

type MaintenanceItem = Equipment | Space;

interface MaintenanceItemsListProps {
  items: MaintenanceItem[];
  onAddItem: (type: MaintenanceItemType) => void;
  onEditItem: (item: MaintenanceItem) => void;
  onAddMaintenance: (item: MaintenanceItem) => void;
  onViewMaintenanceHistory: (item: MaintenanceItem) => void;
}

export function MaintenanceItemsList({
  items,
  onAddItem,
  onEditItem,
  onAddMaintenance,
  onViewMaintenanceHistory
}: MaintenanceItemsListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Filter items by search term, status and type
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ((item.type === "Equipment" && (item as Equipment).serialNumber) && 
       (item as Equipment).serialNumber?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.location && item.location.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;
    
    const matchesType =
      typeFilter === "all" || item.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getItemIcon = (item: MaintenanceItem) => {
    return item.type === "Equipment" ? (
      <Wrench className="h-4 w-4 text-blue-500" />
    ) : (
      <Building className="h-4 w-4 text-purple-500" />
    );
  };

  return (
    <Card className="col-span-1">
      <CardHeader className="flex flex-row items-center">
        <div className="flex-1">
          <CardTitle className="text-lg font-bold">Itens de Manutenção</CardTitle>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Item
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAddItem("Equipment")}>
              <Wrench className="mr-2 h-4 w-4" /> Novo Equipamento
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddItem("Space")}>
              <Building className="mr-2 h-4 w-4" /> Novo Espaço Físico
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar item..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex space-x-2 w-full sm:w-auto">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Tipos</SelectItem>
                <SelectItem value="Equipment">Equipamentos</SelectItem>
                <SelectItem value="Space">Espaços Físicos</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="Active">Ativo</SelectItem>
                <SelectItem value="UnderMaintenance">Em Manutenção</SelectItem>
                <SelectItem value="Obsolete">Obsoleto</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[30px]"></TableHead>
                <TableHead className="w-[250px]">
                  <Button variant="ghost" className="p-0 hover:bg-transparent">
                    <span>Nome</span>
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="hidden md:table-cell">ID/Serial</TableHead>
                <TableHead className="hidden md:table-cell">Localização</TableHead>
                <TableHead>Próxima Manutenção</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{getItemIcon(item)}</TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {item.type === "Equipment" 
                        ? (item as Equipment).serialNumber || "-" 
                        : `${(item as Space).area || "-"} m²`}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{item.location || "-"}</TableCell>
                    <TableCell>
                      {item.nextMaintenanceDate ? (
                        format(new Date(item.nextMaintenanceDate), "dd/MM/yyyy")
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={
                          item.status === "Active"
                            ? "outline"
                            : item.status === "UnderMaintenance"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {item.status === "Active"
                          ? "Ativo"
                          : item.status === "UnderMaintenance"
                          ? "Em Manutenção"
                          : "Obsoleto"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onEditItem(item)}>
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onAddMaintenance(item)}>
                            Registrar Manutenção
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onViewMaintenanceHistory(item)}>
                            Histórico
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Nenhum item encontrado. 
                    <Button 
                      variant="link" 
                      onClick={() => onAddItem("Equipment")}
                      className="px-2 py-0 h-auto"
                    >
                      Adicionar item
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
