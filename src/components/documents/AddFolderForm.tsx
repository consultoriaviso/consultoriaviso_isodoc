
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AddFolderFormProps {
  newFolderName: string;
  onNewFolderNameChange: (value: string) => void;
  onAdd: () => void;
}

export function AddFolderForm({
  newFolderName,
  onNewFolderNameChange,
  onAdd,
}: AddFolderFormProps) {
  return (
    <div className="flex items-center gap-2 p-2">
      <Input
        value={newFolderName}
        onChange={(e) => onNewFolderNameChange(e.target.value)}
        placeholder="Nome da pasta"
        className="h-8"
        onKeyDown={(e) => e.key === "Enter" && onAdd()}
      />
      <Button size="sm" onClick={onAdd}>
        Adicionar
      </Button>
    </div>
  );
}
