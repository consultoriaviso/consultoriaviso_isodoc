
import React, { useState } from "react";
import { useNonConformities } from "@/hooks/useNonConformities";
import { NewOriginDialog } from "./dialogs/NewOriginDialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash, Check, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface OriginsManagerProps {
  onNewOriginSuccess?: () => void;
}

export const OriginsManager = ({ onNewOriginSuccess }: OriginsManagerProps) => {
  const { origins, addOrigin, isLoadingOrigins } = useNonConformities();
  const [isNewOriginDialogOpen, setIsNewOriginDialogOpen] = useState(false);

  const handleAddOrigin = async (data: { name: string; description?: string }) => {
    try {
      await addOrigin.mutateAsync(data);
      setIsNewOriginDialogOpen(false);
      if (onNewOriginSuccess) {
        onNewOriginSuccess();
      }
      return true;
    } catch (error) {
      console.error("Error adding origin:", error);
      return false;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Origens de Não Conformidades</CardTitle>
          <CardDescription>
            Gerencie as origens possíveis de não conformidades
          </CardDescription>
        </div>
        <Button
          onClick={() => setIsNewOriginDialogOpen(true)}
          className="whitespace-nowrap"
        >
          <Plus className="h-4 w-4 mr-2" /> Nova Origem
        </Button>
      </CardHeader>
      <CardContent>
        {isLoadingOrigins ? (
          <div className="text-center py-4">Carregando origens...</div>
        ) : origins && origins.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {origins.map((origin) => (
                <TableRow key={origin.id}>
                  <TableCell>{origin.name}</TableCell>
                  <TableCell>{origin.description || "-"}</TableCell>
                  <TableCell>
                    {origin.active ? (
                      <Badge className="bg-green-100 text-green-800">Ativo</Badge>
                    ) : (
                      <Badge variant="outline">Inativo</Badge>
                    )}
                  </TableCell>
                  <TableCell className="flex space-x-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-900 hover:bg-red-100">
                      <Trash className="h-4 w-4" />
                    </Button>
                    {origin.active ? (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-900 hover:bg-red-100">
                        <X className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:text-green-900 hover:bg-green-100">
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-6">
            <p className="text-muted-foreground">
              Nenhuma origem cadastrada. Clique em "Nova Origem" para começar.
            </p>
          </div>
        )}
      </CardContent>

      <NewOriginDialog
        open={isNewOriginDialogOpen}
        onOpenChange={setIsNewOriginDialogOpen}
        onSave={handleAddOrigin}
      />
    </Card>
  );
};
