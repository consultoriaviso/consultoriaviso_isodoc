
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { DocumentReference } from "@/types/supabase-custom";

export interface ReferencesTableProps {
  references: DocumentReference[];
  isLoading?: boolean;
  onEdit: (reference: DocumentReference) => void;
  onDelete: (reference: DocumentReference) => void;
}

export function ReferencesTable({ 
  references, 
  isLoading = false, 
  onEdit, 
  onDelete 
}: ReferencesTableProps) {
  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[30%]">Grupo</TableHead>
            <TableHead className="w-[30%]">Referência</TableHead>
            <TableHead className="w-[20%]">Último Número</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-6">
                Carregando...
              </TableCell>
            </TableRow>
          ) : references.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-6">
                Nenhuma referência encontrada.
              </TableCell>
            </TableRow>
          ) : (
            references.map((reference) => (
              <TableRow key={reference.id}>
                <TableCell className="font-medium">
                  {reference.group_name}
                </TableCell>
                <TableCell>{reference.reference}</TableCell>
                <TableCell>{reference.last_number}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onEdit(reference)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="text-red-500"
                    onClick={() => onDelete(reference)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
