import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { PartnerCommission, BankInfo, Partner } from "@/types/auth";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, AlertCircle, Check, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PartnerCommissions } from "./PartnerCommissions";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { safeSelectValue } from "../operational-processes/utils/selectUtils";

interface CommissionFormData {
  partnerId: string;
  clientId: string;
  amount: number;
  percentage: number;
  subscriptionId: string;
  referencePeriod: string;
  status: "pending" | "paid" | "canceled";
  paymentDate?: Date;
  paymentNotes?: string;
}

export function CommissionsManagement() {
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isPayDialogOpen, setIsPayDialogOpen] = useState(false);
  const [selectedCommission, setSelectedCommission] = useState<PartnerCommission | null>(null);
  const [formData, setFormData] = useState<CommissionFormData>({
    partnerId: "",
    clientId: "",
    amount: 0,
    percentage: 0,
    subscriptionId: "",
    referencePeriod: format(new Date(), "yyyy-MM"),
    status: "pending",
  });
  const [paymentDate, setPaymentDate] = useState<Date | undefined>(new Date());
  const [paymentNotes, setPaymentNotes] = useState("");
  const queryClient = useQueryClient();

  // Fetch partners
  const { data: partners } = useQuery({
    queryKey: ["partners"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partners")
        .select("*")
        .eq("active", true)
        .order("name");
      if (error) throw error;
      return data as Partner[];
    },
  });

  // Fetch commissions
  const { data: commissions, isLoading } = useQuery({
    queryKey: ["commissions"],
    queryFn: async () => {
      // In a real implementation, we would call the partner_commissions table
      // For now, mock the data
      return [
        {
          id: "1",
          partner_id: "p1",
          client_id: "c1",
          amount: 100,
          percentage: 10,
          payment_date: null,
          subscription_id: "sub-001",
          status: "pending",
          reference_period: "2023-04",
          payment_notes: "",
          created_at: "2023-04-01T00:00:00Z",
          clients: { name: "Cliente A" }
        },
        {
          id: "2",
          partner_id: "p1",
          client_id: "c2",
          amount: 200,
          percentage: 10,
          payment_date: "2023-04-15T00:00:00Z",
          subscription_id: "sub-002",
          status: "paid",
          reference_period: "2023-04",
          payment_notes: "Pago via PIX",
          created_at: "2023-04-01T00:00:00Z",
          clients: { name: "Cliente B" }
        },
      ] as PartnerCommission[];
    },
  });

  // Create commission mutation
  const createCommissionMutation = useMutation({
    mutationFn: async (data: CommissionFormData) => {
      // In a real implementation, this would insert into partner_commissions
      // Mock implementation
      toast.success("Comissão registrada com sucesso!");
      return { id: "new-id" };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commissions"] });
      setIsAddDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Erro ao registrar comissão: ${error.message}`);
    },
  });

  // Pay commission mutation
  const payCommissionMutation = useMutation({
    mutationFn: async (data: { id: string; paymentDate: Date; paymentNotes: string }) => {
      // In a real implementation, this would update the partner_commissions table
      // Mock implementation
      toast.success("Pagamento registrado com sucesso!");
      return { id: data.id };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commissions"] });
      setIsPayDialogOpen(false);
      setSelectedCommission(null);
    },
    onError: (error: any) => {
      toast.error(`Erro ao registrar pagamento: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      partnerId: "",
      clientId: "",
      amount: 0,
      percentage: 0,
      subscriptionId: "",
      referencePeriod: format(new Date(), "yyyy-MM"),
      status: "pending",
    });
  };

  const handleCreateCommission = () => {
    createCommissionMutation.mutate(formData);
  };

  const handlePayCommission = () => {
    if (!selectedCommission || !paymentDate) return;
    
    payCommissionMutation.mutate({
      id: selectedCommission.id,
      paymentDate,
      paymentNotes,
    });
  };

  const openPayDialog = (commission: PartnerCommission) => {
    setSelectedCommission(commission);
    setPaymentDate(new Date());
    setPaymentNotes("");
    setIsPayDialogOpen(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "-";
    return format(new Date(dateString), "dd/MM/yyyy", { locale: ptBR });
  };

  const formatPeriod = (period: string) => {
    const [year, month] = period.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return format(date, "MMMM yyyy", { locale: ptBR });
  };

  const filteredCommissions = commissions
    ? selectedPartner
      ? commissions.filter((commission) => commission.partner_id === selectedPartner)
      : commissions
    : [];

  const pendingCommissions = filteredCommissions.filter(
    (commission) => commission.status === "pending"
  );
  
  const paidCommissions = filteredCommissions.filter(
    (commission) => commission.status === "paid"
  );

  const totalPending = pendingCommissions.reduce(
    (sum, commission) => sum + commission.amount,
    0
  );
  
  const totalPaid = paidCommissions.reduce(
    (sum, commission) => sum + commission.amount,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Comissões</h2>
        <Button onClick={() => setIsAddDialogOpen(true)}>Registrar Comissão</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Comissões Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalPending)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Comissões Pagas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalPaid)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Parceiro Selecionado
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Select
              value={safeSelectValue(selectedPartner)}
              onValueChange={(value) => setSelectedPartner(value === "not_specified" ? null : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Todos os parceiros" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not_specified">Todos os parceiros</SelectItem>
                {partners?.map((partner) => (
                  <SelectItem key={partner.id} value={partner.id}>
                    {partner.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pendentes</TabsTrigger>
          <TabsTrigger value="paid">Pagas</TabsTrigger>
          <TabsTrigger value="partner">Por Parceiro</TabsTrigger>
        </TabsList>
        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Comissões Pendentes</CardTitle>
              <CardDescription>
                Gerenciamento de comissões pendentes de pagamento.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-4">Carregando comissões...</div>
              ) : pendingCommissions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <AlertCircle className="mb-2 h-12 w-12 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Nenhuma comissão pendente</h3>
                  <p className="text-sm text-muted-foreground">
                    Não há comissões pendentes para os filtros selecionados.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Parceiro</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Período</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingCommissions.map((commission) => (
                      <TableRow key={commission.id}>
                        <TableCell>
                          {partners?.find((p) => p.id === commission.partner_id)?.name || "-"}
                        </TableCell>
                        <TableCell>{commission.clients?.name || "-"}</TableCell>
                        <TableCell>{formatPeriod(commission.reference_period)}</TableCell>
                        <TableCell>{formatCurrency(commission.amount)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">Pendente</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => openPayDialog(commission)}
                          >
                            Registrar Pagamento
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="paid">
          <Card>
            <CardHeader>
              <CardTitle>Comissões Pagas</CardTitle>
              <CardDescription>
                Histórico de comissões já pagas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-4">Carregando comissões...</div>
              ) : paidCommissions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <AlertCircle className="mb-2 h-12 w-12 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Nenhuma comissão paga</h3>
                  <p className="text-sm text-muted-foreground">
                    Não há comissões pagas para os filtros selecionados.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Parceiro</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Período</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Data de Pagamento</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paidCommissions.map((commission) => (
                      <TableRow key={commission.id}>
                        <TableCell>
                          {partners?.find((p) => p.id === commission.partner_id)?.name || "-"}
                        </TableCell>
                        <TableCell>{commission.clients?.name || "-"}</TableCell>
                        <TableCell>{formatPeriod(commission.reference_period)}</TableCell>
                        <TableCell>{formatCurrency(commission.amount)}</TableCell>
                        <TableCell>{formatDate(commission.payment_date)}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800">Pago</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="partner">
          {selectedPartner ? (
            <PartnerCommissions partnerId={selectedPartner} />
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <AlertCircle className="mb-2 h-12 w-12 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Nenhum parceiro selecionado</h3>
                  <p className="text-sm text-muted-foreground">
                    Selecione um parceiro para visualizar suas comissões.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog for adding a commission */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Nova Comissão</DialogTitle>
            <DialogDescription>
              Preencha os dados para registrar uma nova comissão.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="partner">Parceiro</Label>
              <Select
                value={safeSelectValue(formData.partnerId)}
                onValueChange={(value) =>
                  setFormData({ ...formData, partnerId: value === "not_specified" ? "" : value })
                }
              >
                <SelectTrigger id="partner">
                  <SelectValue placeholder="Selecione o parceiro" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_specified">Selecione o parceiro</SelectItem>
                  {partners?.map((partner) => (
                    <SelectItem key={partner.id} value={partner.id}>
                      {partner.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="client">Cliente</Label>
              <Input
                id="client"
                value={formData.clientId}
                onChange={(e) =>
                  setFormData({ ...formData, clientId: e.target.value })
                }
                placeholder="ID do cliente"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="amount">Valor (R$)</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      amount: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="0,00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="percentage">Percentual (%)</Label>
                <Input
                  id="percentage"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.percentage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      percentage: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="0"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="subscription">ID da Assinatura</Label>
              <Input
                id="subscription"
                value={formData.subscriptionId}
                onChange={(e) =>
                  setFormData({ ...formData, subscriptionId: e.target.value })
                }
                placeholder="ID da assinatura"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="period">Período de Referência</Label>
              <Input
                id="period"
                type="month"
                value={formData.referencePeriod}
                onChange={(e) =>
                  setFormData({ ...formData, referencePeriod: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateCommission}>Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog for registering payment */}
      <Dialog open={isPayDialogOpen} onOpenChange={setIsPayDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Pagamento</DialogTitle>
            <DialogDescription>
              Informe a data e as observações do pagamento.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Data de Pagamento</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {paymentDate ? format(paymentDate, "PPP", { locale: ptBR }) : "Selecione uma data"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={paymentDate}
                    onSelect={setPaymentDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Observações</Label>
              <Input
                id="notes"
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="Informações adicionais sobre o pagamento"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsPayDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handlePayCommission}>Registrar Pagamento</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
