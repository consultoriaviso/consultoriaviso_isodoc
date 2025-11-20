
import { useState } from "react";
import { DocumentReference } from "@/types/supabase-custom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ReferenceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reference: DocumentReference | null;
  onSave: (data: { group_name: string; reference: string; last_number?: number }) => Promise<boolean>;
}

export function ReferenceDialog({
  open,
  onOpenChange,
  reference,
  onSave,
}: ReferenceDialogProps) {
  const [groupName, setGroupName] = useState(reference?.group_name || "");
  const [referenceValue, setReferenceValue] = useState(reference?.reference || "");
  const [lastNumber, setLastNumber] = useState(reference?.last_number || 0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!reference;

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      const success = await onSave({
        group_name: groupName,
        reference: referenceValue,
        last_number: lastNumber
      });
      if (success) {
        onOpenChange(false);
        setGroupName("");
        setReferenceValue("");
        setLastNumber(0);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Referência" : "Nova Referência"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Edite os dados da referência abaixo."
              : "Preencha os dados da nova referência abaixo."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="group_name" className="text-right">
              Grupo
            </label>
            <Input
              id="group_name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="col-span-3"
              placeholder="Ex: Procedimentos, Formulários"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="reference" className="text-right">
              Referência
            </label>
            <Input
              id="reference"
              value={referenceValue}
              onChange={(e) => setReferenceValue(e.target.value)}
              className="col-span-3"
              placeholder="Ex: PRO, FOR, IT"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="last_number" className="text-right">
              Último Nº
            </label>
            <Input
              id="last_number"
              type="number"
              min="0"
              value={lastNumber}
              onChange={(e) => setLastNumber(parseInt(e.target.value) || 0)}
              className="col-span-3"
              placeholder="Ex: 10"
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
