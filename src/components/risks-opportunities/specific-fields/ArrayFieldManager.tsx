
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";

interface ArrayFieldManagerProps {
  label: string;
  placeholder: string;
  items: string[];
  onItemsChange: (items: string[]) => void;
  disabled?: boolean;
}

export function ArrayFieldManager({
  label,
  placeholder,
  items,
  onItemsChange,
  disabled = false,
}: ArrayFieldManagerProps) {
  const [newItem, setNewItem] = useState('');

  const addItem = () => {
    const trimmedItem = newItem.trim();
    if (!trimmedItem) return;
    
    onItemsChange([...items, trimmedItem]);
    setNewItem('');
  };

  const removeItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onItemsChange(newItems);
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <Badge variant="secondary" className="flex-1 justify-between">
              <span>{item}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeItem(index)}
                disabled={disabled}
                className="h-4 w-4 p-0 ml-2"
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          </div>
        ))}
        <div className="flex gap-2">
          <Input
            placeholder={placeholder}
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            disabled={disabled}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addItem}
            disabled={disabled || !newItem.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
