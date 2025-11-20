
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText } from "lucide-react";
import { Employee, Standard } from "@/types/competence";

interface AwarenessHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
}

export function AwarenessHistoryDialog({ open, onOpenChange, employee }: AwarenessHistoryDialogProps) {
  const [standardFilter, setStandardFilter] = useState<Standard | "all">("all");

  const getStandardName = (standard: Standard) => {
    switch (standard) {
      case 'ISO_9001': return 'ISO 9001 - Qualidade';
      case 'ISO_14001': return 'ISO 14001 - Ambiental';
      case 'ISO_45001': return 'ISO 45001 - SSO';
      default: return standard;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Histórico de Conscientização - {employee?.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Filtros */}
          <div className="flex gap-4 items-center">
            <Select value={standardFilter} onValueChange={(value) => setStandardFilter(value as Standard | "all")}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filtrar por norma" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as normas</SelectItem>
                <SelectItem value="ISO_9001">ISO 9001 - Qualidade</SelectItem>
                <SelectItem value="ISO_14001">ISO 14001 - Ambiental</SelectItem>
                <SelectItem value="ISO_45001">ISO 45001 - SSO</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Placeholder para quando as tabelas estiverem criadas */}
          <div className="text-center py-8 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>Histórico de conscientização estará disponível após a configuração do banco de dados</p>
            <p className="text-sm mt-2">As tabelas de awareness_records precisam ser criadas primeiro</p>
          </div>

          <div className="flex justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
