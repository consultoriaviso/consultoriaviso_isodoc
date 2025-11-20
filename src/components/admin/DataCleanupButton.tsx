
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cleanupExampleData } from "@/utils/cleanupTestData";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const DataCleanupButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleCleanup = async () => {
    setIsLoading(true);
    try {
      const success = await cleanupExampleData();
      if (success) {
        toast.success("Dados de exemplo removidos com sucesso!");
      }
    } catch (error: any) {
      toast.error(`Falha ao limpar dados: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="gap-2">
          <Trash2 className="h-4 w-4" />
          Limpar Dados de Exemplo
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Limpar Dados de Exemplo</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação irá remover todos os dados de exemplo do banco de dados, incluindo comissões de parceiros, leads, tickets de suporte e não conformidades. Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleCleanup}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Limpando...
              </>
            ) : (
              "Sim, limpar dados"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
