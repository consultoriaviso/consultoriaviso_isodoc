
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, X } from "lucide-react";

interface FolderEditFormProps {
  editingName: string;
  onEditingNameChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function FolderEditForm({
  editingName,
  onEditingNameChange,
  onSave,
  onCancel,
}: FolderEditFormProps) {
  return (
    <div className="flex items-center gap-2 flex-1">
      <Input
        value={editingName}
        onChange={(e) => onEditingNameChange(e.target.value)}
        className="h-8"
        onClick={(e) => e.stopPropagation()}
      />
      <Button size="icon" variant="ghost" onClick={onSave}>
        <Save className="h-4 w-4" />
      </Button>
      <Button size="icon" variant="ghost" onClick={onCancel}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
