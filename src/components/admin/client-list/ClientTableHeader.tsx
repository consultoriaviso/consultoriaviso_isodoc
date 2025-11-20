
import { ArrowUpDown } from "lucide-react";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function ClientTableHeader() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>
          <div className="flex items-center">
            Nome
            <ArrowUpDown className="ml-2 h-3 w-3" />
          </div>
        </TableHead>
        <TableHead>Email</TableHead>
        <TableHead>URL Personalizada</TableHead>
        <TableHead>Plano</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Usuários</TableHead>
        <TableHead>Data de Criação</TableHead>
        <TableHead className="w-[110px]"></TableHead>
      </TableRow>
    </TableHeader>
  );
}
