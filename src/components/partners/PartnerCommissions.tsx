
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PartnerCommission } from "@/types/auth";
import { SupabaseClientWithFunctions } from "@/types/supabase-extensions";

// Define a custom type for the client info
interface ClientInfo {
  name: string;
}

// Extend PartnerCommission to include clients property
interface ExtendedPartnerCommission extends PartnerCommission {
  clients?: ClientInfo;
}

const supabaseWithFunctions = supabase as unknown as SupabaseClientWithFunctions;

interface PartnerCommissionsProps {
  partnerId?: string;
}

export function PartnerCommissions({ partnerId }: PartnerCommissionsProps) {
  const [commissions, setCommissions] = useState<ExtendedPartnerCommission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPending, setTotalPending] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);

  const fetchCommissions = async () => {
    setIsLoading(true);
    try {
      if (!partnerId) {
        throw new Error("ID do parceiro é necessário");
      }

      // In a real implementation, we would use the actual rpc function
      // For now, mock the data
      const mockData: ExtendedPartnerCommission[] = [
        {
          id: "1",
          partner_id: partnerId,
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
          partner_id: partnerId,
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
      ];

      const sortedData = mockData.sort((a, b) => {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      setCommissions(sortedData);

      let pendingAmount = 0;
      let paidAmount = 0;

      sortedData.forEach(commission => {
        if (commission.status === 'pending') {
          pendingAmount += commission.amount;
        } else if (commission.status === 'paid') {
          paidAmount += commission.amount;
        }
      });

      setTotalPending(pendingAmount);
      setTotalPaid(paidAmount);
    } catch (error: any) {
      console.error("Erro ao buscar comissões do parceiro:", error.message);
      toast.error("Falha ao carregar comissões");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (partnerId) {
      fetchCommissions();
    }
  }, [partnerId]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const formatPeriod = (period: string) => {
    const [year, month] = period.split('-');
    
    const monthNames = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];
    
    const monthIndex = parseInt(month) - 1;
    return `${monthNames[monthIndex]} ${year}`;
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Comissões Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {totalPending.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pago
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {totalPaid.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Comissões</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Período</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Plano</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data de Criação</TableHead>
                <TableHead>Data de Pagamento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-4">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : commissions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-4">
                    Nenhum histórico de comissão encontrado
                  </TableCell>
                </TableRow>
              ) : (
                commissions.map((commission) => (
                  <TableRow key={commission.id}>
                    <TableCell>{formatPeriod(commission.reference_period)}</TableCell>
                    <TableCell>{commission.clients?.name || 'Cliente não identificado'}</TableCell>
                    <TableCell>{commission.subscription_id}</TableCell>
                    <TableCell>R$ {commission.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={commission.status === "paid" ? "default" : 
                               commission.status === "pending" ? "secondary" : "destructive"}
                      >
                        {commission.status === "paid" 
                          ? "Pago" 
                          : commission.status === "pending" 
                          ? "Pendente" 
                          : "Cancelado"}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(commission.created_at)}</TableCell>
                    <TableCell>{commission.payment_date ? formatDate(commission.payment_date) : "N/A"}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
