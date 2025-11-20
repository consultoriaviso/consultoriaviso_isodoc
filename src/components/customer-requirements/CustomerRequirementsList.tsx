
import { useCustomerRequirements } from "@/hooks/useCustomerRequirements";
import { formatDate } from "@/lib/utils";
import { CustomerRequirement } from "@/types/customer-requirement";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, CheckCircle } from "lucide-react";

interface CustomerRequirementsListProps {
  onEdit: (id: string) => void;
  onReview: (id: string) => void;
}

export function CustomerRequirementsList({ onEdit, onReview }: CustomerRequirementsListProps) {
  const {
    filteredRequirements,
    getClientName,
    getStatusLabel,
    getStatusColor,
    markDelivered
  } = useCustomerRequirements();

  const handleMarkDelivered = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    markDelivered(id);
  };

  const renderActions = (requirement: CustomerRequirement) => {
    const actions = [];
    
    actions.push(
      <Button 
        key="view" 
        variant="ghost" 
        size="sm"
        onClick={() => onEdit(requirement.id)}
        className="mr-1"
      >
        <Eye className="h-4 w-4 mr-1" /> Ver
      </Button>
    );
    
    if (requirement.status === "Draft") {
      actions.push(
        <Button 
          key="edit" 
          variant="ghost" 
          size="sm"
          onClick={() => onEdit(requirement.id)}
          className="mr-1"
        >
          <Edit className="h-4 w-4 mr-1" /> Editar
        </Button>
      );
    }
    
    if (requirement.status === "UnderReview") {
      actions.push(
        <Button 
          key="review" 
          variant="ghost" 
          size="sm"
          onClick={() => onReview(requirement.id)}
          className="mr-1"
        >
          <CheckCircle className="h-4 w-4 mr-1" /> Revisar
        </Button>
      );
    }
    
    if (requirement.status === "Approved") {
      actions.push(
        <Button 
          key="deliver" 
          variant="ghost" 
          size="sm"
          onClick={(e) => handleMarkDelivered(requirement.id, e)}
        >
          <CheckCircle className="h-4 w-4 mr-1" /> Entregar
        </Button>
      );
    }
    
    return actions;
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Código</TableHead>
            <TableHead>Título</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Prazo</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredRequirements.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-4">
                Nenhum requisito encontrado
              </TableCell>
            </TableRow>
          )}
          
          {filteredRequirements.map((req) => (
            <TableRow key={req.id}>
              <TableCell className="font-medium">{req.code}</TableCell>
              <TableCell>{req.title}</TableCell>
              <TableCell>{getClientName(req.clientId)}</TableCell>
              <TableCell>{formatDate(new Date(req.deadline))}</TableCell>
              <TableCell>
                <Badge className={getStatusColor(req.status)}>
                  {getStatusLabel(req.status)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end">
                  {renderActions(req)}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
