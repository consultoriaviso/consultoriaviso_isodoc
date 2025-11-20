
import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Process, ProcessStatus } from "@/types/operational-processes";
import { useOperationalProcesses } from "@/hooks/useOperationalProcesses";
import { Loader2 } from "lucide-react";

interface ProcessesListProps {
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onStartExecution: (id: string) => void;
}

export function ProcessesList({ onView, onEdit, onStartExecution }: ProcessesListProps) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProcessStatus | "all" | "">("all");
  const { processes, isLoading, fetchProcesses } = useOperationalProcesses();

  useEffect(() => {
    fetchProcesses();
  }, [fetchProcesses]);

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status as ProcessStatus | "all" | "");
  };

  // Filtrar processos de forma mais robusta
  const filteredProcesses = processes.filter((process) => {
    const matchesSearch = process.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         process.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || !statusFilter || process.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Processos Operacionais</CardTitle>
        <CardDescription>
          Gerencie e visualize os processos operacionais da sua organização.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="search">Pesquisar Processo</Label>
              <Input
                type="search"
                id="search"
                placeholder="Digite o nome do processo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="status">Filtrar por Status</Label>
              <Select onValueChange={handleStatusFilterChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Todos os Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="archived">Arquivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-4">
              <Loader2 className="animate-spin h-6 w-6" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Nome</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProcesses.map((process) => (
                    <TableRow key={process.id}>
                      <TableCell className="font-medium">{process.name}</TableCell>
                      <TableCell>{process.code}</TableCell>
                      <TableCell>{process.status}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="secondary" size="sm" onClick={() => onView(process.id)}>
                            Visualizar
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => onEdit(process.id)}>
                            Editar
                          </Button>
                          <Button variant="default" size="sm" onClick={() => onStartExecution(process.id)}>
                            Executar
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredProcesses.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        Nenhum processo encontrado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
