
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ManagementReview, ReviewStatus } from "@/types/management-review";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  XCircle,
  ChevronRight,
  Calendar,
  Filter
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReviewsListProps {
  reviews: ManagementReview[];
  onOpenReview: (reviewId: string) => void;
}

export function ReviewsList({ reviews, onOpenReview }: ReviewsListProps) {
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "all">("all");
  
  const getStatusIcon = (status: ReviewStatus) => {
    switch (status) {
      case "Completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "InProgress":
        return <Clock className="h-4 w-4 text-blue-500" />;
      case "Planned":
        return <Calendar className="h-4 w-4 text-yellow-500" />;
      case "Cancelled":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };
  
  const getStatusBadge = (status: ReviewStatus) => {
    switch (status) {
      case "Completed":
        return <Badge variant="outline" className="bg-green-100 text-green-800">Concluída</Badge>;
      case "InProgress":
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">Em Andamento</Badge>;
      case "Planned":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Planejada</Badge>;
      case "Cancelled":
        return <Badge variant="outline" className="bg-red-100 text-red-800">Cancelada</Badge>;
      default:
        return <Badge variant="outline">Desconhecido</Badge>;
    }
  };
  
  const filteredReviews = statusFilter === "all" 
    ? reviews
    : reviews.filter(review => review.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Análises Críticas</h2>
        <div className="flex items-center space-x-2">
          <div className="flex items-center">
            <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as ReviewStatus | "all")}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="Planned">Planejada</SelectItem>
                <SelectItem value="InProgress">Em Andamento</SelectItem>
                <SelectItem value="Completed">Concluída</SelectItem>
                <SelectItem value="Cancelled">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Participantes</TableHead>
            <TableHead>Ações Pendentes</TableHead>
            <TableHead className="text-right">Opções</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredReviews.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                Nenhuma análise crítica encontrada.
              </TableCell>
            </TableRow>
          ) : (
            filteredReviews.map((review) => (
              <TableRow key={review.id}>
                <TableCell>
                  {new Date(review.date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(review.status)}
                    <span>{getStatusBadge(review.status)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {review.participants.length} participantes
                </TableCell>
                <TableCell>
                  {review.actions.filter(a => a.status !== "Completed").length} pendentes
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        Opções
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Ações</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onOpenReview(review.id)}>
                        <ChevronRight className="h-4 w-4 mr-2" />
                        Abrir Análise
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Exportar Relatório
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Enviar por E-mail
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
  );
}
