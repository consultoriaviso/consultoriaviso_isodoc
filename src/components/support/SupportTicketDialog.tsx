
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/providers/AuthProvider";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";

interface SupportTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTicketCreated?: () => void;
}

export function SupportTicketDialog({
  open,
  onOpenChange,
  onTicketCreated
}: SupportTicketDialogProps) {
  const { session } = useAuth();
  const { profile } = useProfile();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState<'Alta' | 'Média' | 'Baixa'>("Média");
  const [description, setDescription] = useState("");
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject || !description) {
      toast.error("Preencha todos os campos obrigatórios.");
      return;
    }
    
    if (!session?.user_id) {
      toast.error("Usuário não autenticado. Faça login novamente.");
      return;
    }
    
    setIsSubmitting(true);
    
    const userName = profile?.name || session?.username || "Usuário";
    const userEmail = profile?.email || session?.email || "";
    
    try {
      const { error } = await supabase
        .from('support_tickets')
        .insert({
          user_id: session.user_id,
          subject,
          description,
          priority,
          user_name: userName,
          email: userEmail,
          status: 'Aberto'
        });
      
      if (error) {
        console.error("Error submitting ticket:", error);
        toast.error("Erro ao enviar ticket. Tente novamente.");
        return;
      }
      
      toast.success("Ticket enviado com sucesso! Em breve entraremos em contato.");
      setSubject("");
      setPriority("Média");
      setDescription("");
      onOpenChange(false);
      
      // Call the onTicketCreated callback if provided
      if (onTicketCreated) {
        onTicketCreated();
      }
    } catch (error) {
      toast.error("Erro ao enviar ticket. Tente novamente.");
      console.error("Error submitting ticket:", error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Enviar Ticket de Suporte</DialogTitle>
          <DialogDescription>
            Descreva seu problema ou dúvida e nossa equipe entrará em contato em breve.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input 
              id="name" 
              value={profile?.name || session?.username || ""} 
              disabled 
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              value={profile?.email || session?.email || ""} 
              disabled 
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="subject">Assunto <span className="text-red-500">*</span></Label>
            <Input 
              id="subject" 
              placeholder="Resumo do problema" 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="priority">Prioridade</Label>
            <Select 
              value={priority} 
              onValueChange={(value) => setPriority(value as 'Alta' | 'Média' | 'Baixa')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Baixa">Baixa</SelectItem>
                <SelectItem value="Média">Média</SelectItem>
                <SelectItem value="Alta">Alta</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Descrição <span className="text-red-500">*</span></Label>
            <Textarea 
              id="description" 
              placeholder="Descreva em detalhes seu problema ou dúvida" 
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          
          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Enviando..." : "Enviar Ticket"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
