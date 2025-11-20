
import { useEffect, useState } from "react";
import { useCustomerRequirements } from "@/hooks/useCustomerRequirements";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Spinner } from "@/components/management-review/Spinner";

interface ReviewDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  requirementId: string | null;
}

export function ReviewDialog({ isOpen, onOpenChange, requirementId }: ReviewDialogProps) {
  const {
    requirements,
    reviewRequirement,
    mockUsers
  } = useCustomerRequirements();

  const [formData, setFormData] = useState({
    isFeasible: true,
    notes: "",
    reviewerId: ""
  });

  const [saving, setSaving] = useState(false);
  const [requirement, setRequirement] = useState<any>(null);

  useEffect(() => {
    if (isOpen && requirementId) {
      const req = requirements.find(r => r.id === requirementId);
      if (req) {
        setRequirement(req);
        setFormData({
          isFeasible: true,
          notes: "",
          reviewerId: mockUsers && mockUsers.length > 0 ? mockUsers[0].id : "default-user"
        });
      }
    }
  }, [isOpen, requirementId, requirements, mockUsers]);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!requirementId) return;
    
    if (!formData.isFeasible && !formData.notes) {
      toast.error("Informe o motivo da rejeição");
      return;
    }
    
    setSaving(true);
    
    try {
      await reviewRequirement(
        requirementId,
        formData.isFeasible,
        formData.notes
      );
      onOpenChange(false);
    } catch (error) {
      console.error("Erro ao revisar requisito:", error);
      toast.error("Erro ao revisar requisito");
    } finally {
      setSaving(false);
    }
  };

  if (!requirement) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Revisar Requisito</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div>
            <h3 className="font-medium">{requirement.code} - {requirement.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{requirement.description}</p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="reviewer">Revisor</Label>
            <Select 
              value={formData.reviewerId} 
              onValueChange={(value) => handleChange("reviewerId", value)}
            >
              <SelectTrigger id="reviewer">
                <SelectValue placeholder="Selecione um revisor" />
              </SelectTrigger>
              <SelectContent>
                {mockUsers && mockUsers.length > 0 ? (
                  mockUsers.map(user => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-users-available">Nenhum usuário disponível</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="isFeasible"
                checked={formData.isFeasible}
                onCheckedChange={(checked) => handleChange("isFeasible", checked)}
              />
              <Label htmlFor="isFeasible">Requisito é viável</Label>
            </div>
            
            {!formData.isFeasible && (
              <div className="space-y-2 mt-4">
                <Label htmlFor="notes">Motivo da rejeição</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  placeholder="Descreva o motivo da rejeição..."
                  rows={4}
                />
              </div>
            )}
          </div>
        </div>
        
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? <Spinner className="mr-2 h-4 w-4" /> : null}
            Concluir Revisão
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
