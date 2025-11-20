
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Textarea } from "@/components/ui/textarea";
import { SupabaseClientWithFunctions } from "@/types/supabase-extensions";

// Converte cliente do supabase para incluir funções RPC personalizadas
const supabaseWithFunctions = supabase as unknown as SupabaseClientWithFunctions;

export function PartnerNewClient() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company_name: "",
    subscription_plan: "Básico",
    monthly_value: 0,
    notes: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "monthly_value" ? parseFloat(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    try {
      const partnerId = session?.partner_id || session?.user_id;
      
      if (!partnerId) {
        throw new Error("ID do parceiro não encontrado");
      }
      
      // Chamar procedimento RPC para registrar cliente através do parceiro
      const { data, error } = await supabaseWithFunctions.rpc("register_partner_client", {
        p_name: formData.name,
        p_email: formData.email,
        p_phone: formData.phone || null,
        p_company_name: formData.company_name || null,
        p_subscription_plan: formData.subscription_plan,
        p_monthly_value: formData.monthly_value,
        p_notes: formData.notes || null,
        p_partner_id: partnerId
      });

      if (error) throw error;
      
      toast.success("Cliente cadastrado com sucesso!");
      navigate("/partner/dashboard?tab=clients");
    } catch (error: any) {
      console.error("Erro ao cadastrar cliente:", error.message);
      toast.error("Falha ao cadastrar cliente: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Cadastrar Novo Cliente</h1>
          <p className="text-muted-foreground">
            Informe os dados do cliente para cadastro
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Dados do Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome do Cliente *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="company_name">Nome da Empresa</Label>
                  <Input
                    id="company_name"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="subscription_plan">Plano de Assinatura *</Label>
                  <select
                    id="subscription_plan"
                    name="subscription_plan"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={formData.subscription_plan}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Básico">Básico</option>
                    <option value="Intermediário">Intermediário</option>
                    <option value="Avançado">Avançado</option>
                    <option value="Premium">Premium</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="monthly_value">Valor Mensal (R$) *</Label>
                  <Input
                    id="monthly_value"
                    name="monthly_value"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.monthly_value}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="col-span-1 md:col-span-2 space-y-2">
                  <Label htmlFor="notes">Observações</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    rows={4}
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Informações adicionais sobre o cliente..."
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="mr-2"
                  onClick={() => navigate("/partner/dashboard")}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center">
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></span>
                      Cadastrando...
                    </span>
                  ) : 'Cadastrar Cliente'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
