
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface SpecialtyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSpecialtyAdded: (specialty: string) => void;
  existingSpecialties: string[];
}

export function SpecialtyDialog({
  open,
  onOpenChange,
  onSpecialtyAdded,
  existingSpecialties,
}: SpecialtyDialogProps) {
  const [specialty, setSpecialty] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!specialty.trim()) {
        throw new Error("O nome da especialidade é obrigatório");
      }

      // Check if specialty already exists
      if (existingSpecialties.includes(specialty.trim())) {
        throw new Error("Esta especialidade já existe");
      }

      // Add the specialty
      onSpecialtyAdded(specialty.trim());
      setSpecialty("");
      onOpenChange(false);
      toast.success("Especialidade adicionada com sucesso!");
    } catch (error: any) {
      toast.error(error.message || "Erro ao adicionar especialidade");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Nova Especialidade</DialogTitle>
          <DialogDescription>
            Adicione uma nova especialidade para auditores
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="specialty">Nome da Especialidade</Label>
              <Input
                id="specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Ex: ISO 9001, ISO 14001"
                disabled={isLoading}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Adicionando..." : "Adicionar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
