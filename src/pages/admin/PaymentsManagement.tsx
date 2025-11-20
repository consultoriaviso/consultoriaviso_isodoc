
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Download, ExternalLink, FileSearch, Search, Filter, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { format } from "date-fns";

// Types for payments
interface Payment {
  id: string;
  clientName: string;
  clientEmail: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  paymentMethod: string;
  date: Date;
  invoiceNumber: string;
  plan: string;
}

export default function PaymentsManagement() {
  const [payments, setPayments] = useState<Payment[]>([]);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isPaymentDetailsOpen, setIsPaymentDetailsOpen] = useState(false);

  // Filter payments based on search term and filters
  const filteredPayments = payments.filter(payment => {
    // Search term filter
    const matchesSearch = 
      payment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status filter
    const matchesStatus = statusFilter ? payment.status === statusFilter : true;
    
    // Date filter
    const matchesStartDate = startDate ? payment.date >= startDate : true;
    const matchesEndDate = endDate ? payment.date <= endDate : true;
    
    return matchesSearch && matchesStatus && matchesStartDate && matchesEndDate;
  });

  const handlePaymentClick = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsPaymentDetailsOpen(true);
  };

  const handleRefund = (id: string) => {
    setPayments(prev => 
      prev.map(p => {
        if (p.id === id) {
          return { ...p, status: 'refunded' };
        }
        return p;
      })
    );
    toast.success("Pagamento reembolsado com sucesso");
    setIsPaymentDetailsOpen(false);
  };

  const handleDownloadInvoice = (invoiceNumber: string) => {
    toast.success(`Nota fiscal ${invoiceNumber} baixada com sucesso`);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter(undefined);
    setStartDate(undefined);
    setEndDate(undefined);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-500">Pago</Badge>;
      case "pending":
        return <Badge variant="outline" className="border-amber-500 text-amber-500">Pendente</Badge>;
      case "failed":
        return <Badge variant="destructive">Falhou</Badge>;
      case "refunded":
        return <Badge variant="secondary">Reembolsado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase
          .from('payment_transactions')
          .select('id, amount, status, payment_method, created_at, client_id, plan')
          .order('created_at', { ascending: false })
        if (error) throw error
        const clientsMap: Record<string, { name: string; email?: string }> = {}
        const clientIds = Array.from(new Set((data || []).map(d => d.client_id).filter(Boolean)))
        if (clientIds.length) {
          const { data: clients } = await supabase
            .from('clients')
            .select('id, name')
            .in('id', clientIds as string[])
          for (const c of (clients || [])) clientsMap[(c as any).id] = { name: (c as any).name }
        }
        const formatted = (data || []).map((p: any) => ({
          id: p.id,
          clientName: clientsMap[p.client_id]?.name || '—',
          clientEmail: '—',
          amount: p.amount || 0,
          status: p.status || 'pending',
          paymentMethod: p.payment_method || '—',
          date: new Date(p.created_at),
          invoiceNumber: `INV-${String(p.id).slice(0,8)}`,
          plan: p.plan || '—',
        })) as Payment[]
        setPayments(formatted)
      } catch (e) {
        console.error('Erro ao carregar pagamentos:', e)
        toast.error('Erro ao carregar pagamentos')
      }
    })()
  }, [])

  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="mb-4">
          <Button variant="link" onClick={() => window.location.assign('/dashboard')} className="px-0">
            ◀ Voltar ao Painel de Controle
          </Button>
        </div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Pagamentos</h1>
            <p className="text-muted-foreground">
              Gerencie os pagamentos recebidos na plataforma
            </p>
          </div>
          <Button onClick={() => toast.success("Relatório de pagamentos gerado")} variant="outline">
            <Download className="mr-2 h-4 w-4" /> Exportar
          </Button>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Histórico de Pagamentos</CardTitle>
            <CardDescription>
              Visualize e gerencie todos os pagamentos da plataforma
            </CardDescription>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por cliente ou fatura..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos</SelectItem>
                    <SelectItem value="paid">Pago</SelectItem>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="failed">Falhou</SelectItem>
                    <SelectItem value="refunded">Reembolsado</SelectItem>
                  </SelectContent>
                </Select>
                
                <div className="flex space-x-2">
                  <DatePicker
                    date={startDate}
                    setDate={setStartDate}
                    placeholder="Data inicial"
                  />
                  <DatePicker
                    date={endDate}
                    setDate={setEndDate}
                    placeholder="Data final"
                  />
                </div>
                
                <Button variant="outline" onClick={resetFilters} size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Fatura</TableHead>
                    <TableHead>Plano</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.length > 0 ? (
                    filteredPayments.map((payment) => (
                      <TableRow 
                        key={payment.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handlePaymentClick(payment)}
                      >
                        <TableCell>
                          <div>
                            <p className="font-medium">{payment.clientName}</p>
                            <p className="text-sm text-muted-foreground">{payment.clientEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell>{payment.invoiceNumber}</TableCell>
                        <TableCell>{payment.plan}</TableCell>
                        <TableCell>R$ {payment.amount.toFixed(2)}</TableCell>
                        <TableCell>{format(payment.date, 'dd/MM/yyyy')}</TableCell>
                        <TableCell>{payment.paymentMethod}</TableCell>
                        <TableCell>{getStatusBadge(payment.status)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadInvoice(payment.invoiceNumber);
                          }}>
                            <FileSearch className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-4 text-muted-foreground">
                        Nenhum pagamento encontrado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Payment Details Dialog */}
        {selectedPayment && (
          <Dialog open={isPaymentDetailsOpen} onOpenChange={setIsPaymentDetailsOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Detalhes do Pagamento</DialogTitle>
                <DialogDescription>
                  Informações detalhadas sobre o pagamento
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Cliente</h3>
                    <p>{selectedPayment.clientName}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Email</h3>
                    <p>{selectedPayment.clientEmail}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Fatura</h3>
                    <p>{selectedPayment.invoiceNumber}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Data</h3>
                    <p>{format(selectedPayment.date, 'dd/MM/yyyy')}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Plano</h3>
                    <p>{selectedPayment.plan}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Método de Pagamento</h3>
                    <p>{selectedPayment.paymentMethod}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Valor</h3>
                    <p className="text-lg font-bold">R$ {selectedPayment.amount.toFixed(2)}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-muted-foreground">Status</h3>
                    <div className="mt-1">{getStatusBadge(selectedPayment.status)}</div>
                  </div>
                </div>
                
                <div className="border-t border-border pt-4 mt-4">
                  <h3 className="font-medium mb-2">Ações</h3>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadInvoice(selectedPayment.invoiceNumber)}
                      className="flex-1"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Baixar Nota
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open("#", "_blank")}
                      className="flex-1"
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Ver Detalhes
                    </Button>
                  </div>
                  
                  {selectedPayment.status === 'paid' && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRefund(selectedPayment.id)}
                      className="w-full mt-2"
                    >
                      <RefreshCcw className="mr-2 h-4 w-4" />
                      Processar Reembolso
                    </Button>
                  )}
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsPaymentDetailsOpen(false)}>
                  Fechar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </AdminLayout>
  );
}

// Adicionar integração real com o banco de dados
const loadPayments = async () => {
  try {
    const { data, error } = await supabase
      .from('payment_transactions')
      .select(`
        *,
        clients(
          name,
          client_contacts!inner(
            email
          )
        ),
        subscriptions(
          subscription_plans(
            nome
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formattedPayments = data.map(payment => ({
      id: payment.id,
      clientName: payment.clients.name,
      clientEmail: payment.clients.client_contacts[0]?.email || '',
      amount: payment.amount,
      status: payment.status,
      paymentMethod: payment.payment_method || 'N/A',
      date: new Date(payment.created_at),
      invoiceNumber: `INV-${payment.id.slice(0, 8)}`,
      plan: payment.subscriptions?.subscription_plans?.nome || 'N/A'
    }));

    setPayments(formattedPayments);
  } catch (error) {
    console.error('Erro ao carregar pagamentos:', error);
    toast.error('Erro ao carregar pagamentos');
  }
};
