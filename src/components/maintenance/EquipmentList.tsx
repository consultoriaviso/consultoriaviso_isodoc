
import { useState } from "react";
import { format } from "date-fns";
import { ArrowUpDown, MoreHorizontal, Plus, Search, Wrench } from "lucide-react";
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
import { Equipment } from "@/types/maintenance";
import { Badge } from "@/components/ui/badge";

interface EquipmentListProps {
  equipment: Equipment[];
  onAddEquipment: () => void;
  onEditEquipment: (equipment: Equipment) => void;
  onAddMaintenance: (equipment: Equipment) => void;
  onViewMaintenanceHistory: (equipment: Equipment) => void;
}

export function EquipmentList({
  equipment,
  onAddEquipment,
  onEditEquipment,
  onAddMaintenance,
  onViewMaintenanceHistory
}: EquipmentListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Filter equipment by search term and status
  const filteredEquipment = equipment.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.serialNumber && item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.location && item.location.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <Card className="col-span-1">
      <CardHeader className="flex flex-row items-center">
        <div className="flex-1">
          <CardTitle className="text-lg font-bold">Equipamentos</CardTitle>
        </div>
        <Button onClick={onAddEquipment}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Equipamento
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar equipamento..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="Active">Ativo</SelectItem>
              <SelectItem value="UnderMaintenance">Em Manutenção</SelectItem>
              <SelectItem value="Obsolete">Obsoleto</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">
                  <Button variant="ghost" className="p-0 hover:bg-transparent">
                    <span>Nome</span>
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="hidden md:table-cell">Serial</TableHead>
                <TableHead className="hidden md:table-cell">Localização</TableHead>
                <TableHead>Próxima Manutenção</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEquipment.length > 0 ? (
                filteredEquipment.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="hidden md:table-cell">{item.serialNumber || "-"}</TableCell>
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
                          <DropdownMenuItem onClick={() => onEditEquipment(item)}>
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
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum equipamento encontrado. 
                    <Button 
                      variant="link" 
                      onClick={onAddEquipment}
                      className="px-2 py-0 h-auto"
                    >
                      Adicionar equipamento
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
