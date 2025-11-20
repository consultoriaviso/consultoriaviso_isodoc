
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { ContactsManager } from "@/components/admin/ContactsManager";
import { CompanyDataSection } from "@/components/admin/client-form/CompanyDataSection";
import { AddressSection } from "@/components/admin/client-form/AddressSection";
import { PlanSection } from "@/components/admin/client-form/PlanSection";
import { ClientContact, SubscriptionPlan, ClientFormData } from "@/types/client";
import { useClientRegistration } from "@/hooks/useClientRegistration";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const createClientSchema = z.object({
  name: z.string().min(2, { message: "O nome é obrigatório" }),
  nome_fantasia: z.string().min(2, { message: "O nome fantasia é obrigatório" }),
  cnpj: z.string().min(14, { message: "CNPJ deve ter 14 dígitos" }),
  company_name: z.string().optional(),
  endereco_logradouro: z.string().min(5, { message: "Logradouro é obrigatório" }),
  endereco_numero: z.string().min(1, { message: "Número é obrigatório" }),
  endereco_complemento: z.string().optional(),
  endereco_bairro: z.string().min(2, { message: "Bairro é obrigatório" }),
  endereco_cidade: z.string().min(2, { message: "Cidade é obrigatória" }),
  endereco_estado: z.string().length(2, { message: "Estado deve ter 2 caracteres" }),
  endereco_cep: z.string().min(8, { message: "CEP deve ter 8 dígitos" }),
  plano: z.string().min(1, { message: "Selecione um plano" }),
  data_vencimento: z.string().min(1, { message: "Data de vencimento é obrigatória" }),
  url_personalizada: z.string().min(3, { message: "URL personalizada deve ter pelo menos 3 caracteres" }),
  contacts: z.array(z.any()).min(1, { message: "Adicione pelo menos um contato" }),
});

export default function NewClient() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<ClientContact[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [customUrl, setCustomUrl] = useState("");
  const { registerClient, isSubmitting } = useClientRegistration();
  
  const form = useForm<ClientFormData>({
    resolver: zodResolver(createClientSchema),
    defaultValues: {
      name: "",
      nome_fantasia: "",
      cnpj: "",
      company_name: "",
      endereco_logradouro: "",
      endereco_numero: "",
      endereco_complemento: "",
      endereco_bairro: "",
      endereco_cidade: "",
      endereco_estado: "",
      endereco_cep: "",
      plano: "",
      data_vencimento: "",
      url_personalizada: "",
      contacts: [],
    },
  });

  // Carregar planos de assinatura
  useEffect(() => {
    const loadPlans = async () => {
      try {
        console.log('Carregando planos do banco de dados...');
        
        // Carregar APENAS do banco de dados
        const { data: dbPlans, error } = await supabase
          .from('subscription_plans')
          .select('*')
          .eq('ativo', true)
          .order('usuarios_inclusos');
        
        if (error) {
          console.error('Erro ao carregar planos:', error);
          toast.error('Erro ao carregar planos do banco de dados');
          return;
        }

        if (dbPlans && dbPlans.length > 0) {
          console.log('Planos carregados do banco:', dbPlans);
          setPlans(dbPlans);
        } else {
          console.warn('Nenhum plano ativo encontrado no banco de dados');
          toast.error('Nenhum plano disponível. Configure os planos primeiro no módulo de gerenciamento.');
          setPlans([]);
        }
      } catch (error) {
        console.error('Erro ao carregar planos:', error);
        toast.error('Erro ao carregar planos');
        setPlans([]);
      }
    };
    
    loadPlans();
  }, []);

  // Gerar URL personalizada baseada no nome fantasia (apenas slug)
  const generateCustomUrl = (nomeFantasia: string) => {
    const slug = nomeFantasia
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
      .replace(/^-+|-+$/g, '');
    setCustomUrl(slug);
  };

  // Atualizar URL quando nome fantasia mudar
  const watchNomeFantasia = form.watch("nome_fantasia");
  useEffect(() => {
    if (watchNomeFantasia) {
      generateCustomUrl(watchNomeFantasia);
    }
  }, [watchNomeFantasia]);

  // Atualizar usuários liberados quando plano mudar
  const watchPlano = form.watch("plano");
  useEffect(() => {
    if (watchPlano) {
      const plan = plans.find(p => p.nome === watchPlano);
      setSelectedPlan(plan || null);
    }
  }, [watchPlano, plans]);

  // Atualizar contatos no formulário
  useEffect(() => {
    form.setValue("contacts", contacts);
  }, [contacts, form]);

  const onSubmit = async (data: ClientFormData) => {
    if (contacts.length === 0) {
      toast.error("Adicione pelo menos um contato");
      return;
    }

    const masterContact = contacts.find(c => c.is_master);
    if (!masterContact) {
      toast.error("Defina um contato como Master");
      return;
    }

    // Não verificar disponibilidade via REST (RLS). A Edge Function garante unicidade.

    const payload: ClientFormData = {
      ...data,
      usuarios_liberados: selectedPlan?.usuarios_inclusos,
    };
    const result = await registerClient(payload);
    if (result.success) {
      navigate("/admin/clients");
    }
  };

  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            className="mr-4"
            onClick={() => navigate("/admin/clients")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Novo Cliente</h1>
            <p className="text-muted-foreground">
              Cadastre um novo cliente na plataforma
            </p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <CompanyDataSection 
              form={form} 
              customUrl={customUrl} 
              onUrlChange={setCustomUrl}
            />
            <AddressSection form={form} />
            
            <Card>
              <CardHeader>
                <CardTitle>Contatos</CardTitle>
                <CardDescription>
                  Adicione os contatos da empresa. Um deles deve ser definido como Master para receber as credenciais.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContactsManager contacts={contacts} onChange={setContacts} />
              </CardContent>
            </Card>

            <PlanSection form={form} plans={plans} selectedPlan={selectedPlan} />

            <CardFooter className="flex justify-between">
              <Button
                variant="outline"
                type="button"
                onClick={() => navigate("/admin/clients")}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                <Save className="mr-2 h-4 w-4" />
                {isSubmitting ? "Salvando..." : "Salvar Cliente"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
}
