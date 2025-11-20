
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";

interface MaterialsManagerProps {
  materials: string[];
  onMaterialsChange: (materials: string[]) => void;
}

export function MaterialsManager({ materials, onMaterialsChange }: MaterialsManagerProps) {
  const [newMaterial, setNewMaterial] = useState('');

  const addMaterial = () => {
    if (newMaterial.trim()) {
      onMaterialsChange([...materials, newMaterial.trim()]);
      setNewMaterial('');
    }
  };

  const removeMaterial = (index: number) => {
    onMaterialsChange(materials.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <Label>Materiais Utilizados</Label>
      <div className="flex gap-2">
        <Input
          value={newMaterial}
          onChange={(e) => setNewMaterial(e.target.value)}
          placeholder="Adicionar material"
          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMaterial())}
        />
        <Button type="button" onClick={addMaterial} variant="outline">
          Adicionar
        </Button>
      </div>
      {materials.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {materials.map((material, index) => (
            <Badge key={index} variant="outline" className="flex items-center gap-1">
              {material}
              <X className="h-3 w-3 cursor-pointer" onClick={() => removeMaterial(index)} />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
