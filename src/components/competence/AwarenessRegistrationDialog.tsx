
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Employee } from "@/types/competence";
import { AwarenessRegistrationForm } from "./awareness/AwarenessRegistrationForm";

interface AwarenessRegistrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
  onSaved: () => void;
}

export function AwarenessRegistrationDialog({ 
  open, 
  onOpenChange, 
  employee, 
  onSaved 
}: AwarenessRegistrationDialogProps) {
  if (!employee) return null;

  const handleSaved = () => {
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Registrar Conscientização - {employee.name}
          </DialogTitle>
        </DialogHeader>

        <AwarenessRegistrationForm
          employee={employee}
          onSaved={handleSaved}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
