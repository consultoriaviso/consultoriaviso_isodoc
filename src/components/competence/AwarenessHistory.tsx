
import { AwarenessHistoryDialog } from "./awareness/AwarenessHistoryDialog";
import { Employee } from "@/types/competence";

interface AwarenessHistoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
}

export function AwarenessHistory({ open, onOpenChange, employee }: AwarenessHistoryProps) {
  return (
    <AwarenessHistoryDialog 
      open={open} 
      onOpenChange={onOpenChange} 
      employee={employee} 
    />
  );
}
