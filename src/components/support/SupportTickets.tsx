
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SupportTicketDialog } from "./SupportTicketDialog";
import { MessageCircle, Loader2, PlusCircle } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Ticket } from "@/types/support";
import { SupabaseClientWithFunctions } from "@/types/supabase-extensions";

interface SupportTicketsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SupportTickets({
  open,
  onOpenChange
}: SupportTicketsProps) {
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();
  
  const loadUserTickets = async () => {
    if (!session?.user_id) return;
    
    try {
      setLoading(true);
      
      // Use RPC function instead of querying the table directly to avoid permissions issues
      const { data, error } = await (supabase as unknown as SupabaseClientWithFunctions)
        .rpc('get_all_support_tickets');
        
      if (error) {
        console.error("Error fetching tickets:", error);
        toast.error("Erro ao carregar tickets");
      } else {
        setTickets(data as Ticket[]);
      }
    } catch (err) {
      console.error("Exception when fetching tickets:", err);
      toast.error("Erro ao carregar tickets");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (open && session?.user_id) {
      loadUserTickets();
    }
  }, [open, session?.user_id]);
  
  // Function to get appropriate badge color based on status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Aberto":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200">{status}</Badge>;
      case "Em andamento":
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100 border-purple-200">{status}</Badge>;
      case "Resolvido":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">{status}</Badge>;
      case "Pendente":
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100 border-orange-200">{status}</Badge>;
      case "Fechado":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100 border-gray-200">{status}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  // Function to get appropriate badge color based on priority
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Alta":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">{priority}</Badge>;
      case "Média":
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200">{priority}</Badge>;
      case "Baixa":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">{priority}</Badge>;
      default:
        return <Badge>{priority}</Badge>;
    }
  };
  
  const handleNewTicket = () => {
    setNewTicketOpen(true);
  };
  
  const handleTicketCreated = () => {
    // Reload tickets after a new ticket is created
    loadUserTickets();
  };
  
  // Function to render the ticket detail modal - to be implemented in the future
  const handleViewTicketDetail = (ticket: Ticket) => {
    toast.info(`Detalhes do ticket "${ticket.subject}" - Funcionalidade em desenvolvimento`);
  };
  
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Meus Tickets de Suporte</DialogTitle>
            <DialogDescription>
              Visualize o histórico e status dos seus tickets de suporte.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-between items-center my-4">
            <h3 className="text-sm font-medium">Total de tickets: {tickets.length}</h3>
            <Button onClick={handleNewTicket}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Novo Ticket
            </Button>
          </div>
          
          <div className="space-y-4 flex-1 overflow-y-auto pr-2">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : tickets.length > 0 ? (
              tickets.map((ticket) => (
                <Card key={ticket.id} className="cursor-pointer hover:border-primary/50 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between">
                      <div className="flex items-center gap-2">
                        <MessageCircle className="h-5 w-5 text-muted-foreground" />
                        <CardTitle className="text-base">#{ticket.id.slice(-5)}</CardTitle>
                      </div>
                      {getStatusBadge(ticket.status)}
                    </div>
                    <CardDescription className="font-medium text-sm text-foreground">
                      {ticket.subject}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <div className="flex justify-between text-sm">
                      <div>Prioridade: {getPriorityBadge(ticket.priority)}</div>
                      <div className="text-muted-foreground">Criado em: {new Date(ticket.created_at).toLocaleDateString('pt-BR')}</div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-1">
                    <div className="w-full flex justify-between items-center">
                      <div className="text-xs text-muted-foreground">
                        Última resposta: {ticket.last_response_at 
                          ? new Date(ticket.last_response_at).toLocaleDateString('pt-BR') 
                          : "Aguardando"}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewTicketDetail(ticket)}
                      >
                        Ver Detalhes
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Você ainda não possui tickets de suporte.</p>
                <p className="text-sm mt-2">Clique em "Novo Ticket" para criar um chamado.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      <SupportTicketDialog 
        open={newTicketOpen} 
        onOpenChange={setNewTicketOpen}
        onTicketCreated={handleTicketCreated}
      />
    </>
  );
}
