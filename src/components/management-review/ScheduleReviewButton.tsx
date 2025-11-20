
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ScheduleReviewButtonProps {
  onSchedule: (date: Date) => void;
}

export function ScheduleReviewButton({ onSchedule }: ScheduleReviewButtonProps) {
  const [open, setOpen] = useState(false);
  const [reviewDate, setReviewDate] = useState<string>(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  const handleSchedule = () => {
    const date = new Date(reviewDate);
    if (isNaN(date.getTime())) {
      toast.error("Por favor, selecione uma data válida");
      return;
    }
    
    onSchedule(date);
    setOpen(false);
    toast.success("Análise crítica agendada com sucesso para " + date.toLocaleDateString());
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Calendar className="mr-2 h-4 w-4" />
          Agendar Nova Análise
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Agendar Nova Análise Crítica</DialogTitle>
          <DialogDescription>
            Selecione a data para a próxima análise crítica. Todos os participantes serão notificados.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">
              Data
            </Label>
            <Input
              id="date"
              type="date"
              value={reviewDate}
              onChange={(e) => setReviewDate(e.target.value)}
              className="col-span-3"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSchedule}>
            Agendar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
