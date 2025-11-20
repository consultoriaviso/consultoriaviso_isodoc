
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function EmptyState() {
  return (
    <Alert variant="default" className="mt-4">
      <Info className="h-4 w-4" />
      <AlertTitle>Sem usuários</AlertTitle>
      <AlertDescription>
        Nenhum usuário foi encontrado.
      </AlertDescription>
    </Alert>
  );
}
