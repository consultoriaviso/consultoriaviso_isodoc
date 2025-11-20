
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Info, Edit, Check, Clock, AlertCircle, Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { ChangeRequest } from "@/types/change-management";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ChangesTableProps {
  changes: ChangeRequest[];
  isLoading: boolean;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onClose: (id: string) => void;
}

export function ChangesTable({ 
  changes, 
  isLoading,
  onView,
  onEdit,
  onClose
}: ChangesTableProps) {
  const getStatusBadgeData = (status: string) => {
    switch (status) {
      case 'Draft': 
        return { color: "bg-gray-100 text-gray-800 border-gray-200", icon: <Calendar className="h-3 w-3 mr-1" /> };
      case 'Pending': 
        return { color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: <Clock className="h-3 w-3 mr-1" /> };
      case 'InProgress': 
        return { color: "bg-blue-100 text-blue-800 border-blue-200", icon: <AlertCircle className="h-3 w-3 mr-1" /> };
      case 'Approved': 
        return { color: "bg-purple-100 text-purple-800 border-purple-200", icon: <Check className="h-3 w-3 mr-1" /> };
      case 'Implemented': 
        return { color: "bg-green-100 text-green-800 border-green-200", icon: <Check className="h-3 w-3 mr-1" /> };
      case 'Rejected': 
        return { color: "bg-red-100 text-red-800 border-red-200", icon: <AlertCircle className="h-3 w-3 mr-1" /> };
      default: 
        return { color: "bg-gray-100 text-gray-800 border-gray-200", icon: null };
    }
  };

  const isOverdue = (change: ChangeRequest) => {
    if (change.status !== 'InProgress' || !change.approvalDate) return false;
    
    const approvalDate = new Date(change.approvalDate);
    const estimatedDays = change.estimatedTime.value;
    const unit = change.estimatedTime.unit;
    
    let dueDate = new Date(approvalDate);
    if (unit === 'Days') {
      dueDate.setDate(dueDate.getDate() + estimatedDays);
    } else if (unit === 'Weeks') {
      dueDate.setDate(dueDate.getDate() + (estimatedDays * 7));
    } else if (unit === 'Months') {
      dueDate.setMonth(dueDate.getMonth() + estimatedDays);
    }
    
    return new Date() > dueDate;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8 border rounded-lg bg-background/50 animate-pulse">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary animate-spin rounded-full"></div>
          <span className="text-muted-foreground">Carregando...</span>
        </div>
      </div>
    );
  }

  if (changes.length === 0) {
    return (
      <div className="text-center p-12 border rounded-lg bg-background/50">
        <div className="flex flex-col items-center justify-center space-y-2">
          <Calendar className="h-12 w-12 text-muted-foreground/50" />
          <p className="text-xl font-medium text-muted-foreground">Nenhuma mudança encontrada</p>
          <p className="text-sm text-muted-foreground">Tente ajustar os filtros ou crie um novo registro de mudança.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg shadow-sm overflow-hidden bg-white">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="font-medium">Código</TableHead>
            <TableHead className="font-medium">Solicitante</TableHead>
            <TableHead className="font-medium">Caso de Mudança</TableHead>
            <TableHead className="font-medium">Status</TableHead>
            <TableHead className="font-medium">Data de Criação</TableHead>
            <TableHead className="font-medium">Resultado Pretendido</TableHead>
            <TableHead className="text-right font-medium">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {changes.map((change) => {
            const { color, icon } = getStatusBadgeData(change.status);
            const overdue = isOverdue(change);
            
            return (
              <TableRow 
                key={change.id}
                className={cn(
                  "hover:bg-muted/5 transition-colors cursor-pointer",
                  overdue && "bg-red-50/50 hover:bg-red-50"
                )}
                onClick={() => onView(change.id)}
              >
                <TableCell className="font-medium">{change.code}</TableCell>
                <TableCell>
                  {typeof change.proposer === 'object' 
                    ? change.proposer.name 
                    : change.proposerName}
                </TableCell>
                <TableCell>{change.title}</TableCell>
                <TableCell>
                  <Badge className={cn("flex items-center", color)}>
                    {icon}
                    {change.status}
                    {overdue && (
                      <span className="ml-1 text-xs bg-red-200 text-red-800 px-1 rounded">
                        Atrasado
                      </span>
                    )}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(change.createdDate)}</TableCell>
                <TableCell>
                  {change.intendedOutcome.length > 50
                    ? `${change.intendedOutcome.substring(0, 50)}...`
                    : change.intendedOutcome}
                </TableCell>
                <TableCell className="text-right">
                  <TooltipProvider>
                    <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              onView(change.id);
                            }}
                          >
                            <Info className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Ver detalhes</p>
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(change.id);
                            }}
                            disabled={change.status === 'Implemented' || change.status === 'Rejected'}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Editar mudança</p>
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              onClose(change.id);
                            }}
                            disabled={change.status !== 'Approved' && change.status !== 'InProgress'}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Encerrar mudança</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TooltipProvider>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
