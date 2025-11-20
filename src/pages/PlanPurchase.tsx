
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ArrowLeft, Shield, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { hashPassword } from "@/services/auth/passwordService";
import { v4 as uuidv4 } from "uuid";

import { supabase } from "@/integrations/supabase/client";
import { stripeService } from "@/services/stripe/stripeService";

  interface CompanyFormData {
  // Dados da empresa
  companyName: string;
  cnpj: string;
  tradeName: string;
  stateRegistration: string;
  
  // Endereço
  zipCode: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  
  // Contato
  phone: string;
  mobile: string;
  email: string;
  
  // Responsável
  responsibleName: string;
  responsibleJobTitle: string;
  responsibleEmail: string;
  responsiblePhone: string;
  accountPassword: string;
  accountPasswordConfirm: string;
  
  // Plano selecionado
  selectedPlan: string;
  customUrl?: string;
}

export default function PlanPurchase() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const planFromUrl = searchParams.get('plan') || 'Professional';
  
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<CompanyFormData>({
    companyName: "",
    cnpj: "",
    tradeName: "",
    stateRegistration: "",
    zipCode: "",
    address: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    phone: "",
    mobile: "",
    email: "",
    responsibleName: "",
    responsibleJobTitle: "",
    responsibleEmail: "",
    responsiblePhone: "",
    accountPassword: "",
    accountPasswordConfirm: "",
    selectedPlan: planFromUrl
  });

  const plans = {
    Basic: { price: "99", name: "Basic" },
    Professional: { price: "299", name: "Professional" },
    Enterprise: { price: "799", name: "Enterprise" }
  };

  const currentPlan = plans[formData.selectedPlan as keyof typeof plans];

  const handleInputChange = (field: keyof CompanyFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (currentStep < 3) {
      // Validações básicas
      if (currentStep === 2) {
        if (!formData.responsibleEmail || !formData.accountPassword || !formData.accountPasswordConfirm) {
          toast.error("Preencha email e senha");
          return;
        }
        if (formData.accountPassword.length < 6) {
          toast.error("Senha deve ter no mínimo 6 caracteres");
          return;
        }
        if (formData.accountPassword !== formData.accountPasswordConfirm) {
          toast.error("Senhas não conferem");
          return;
        }
      }
      setCurrentStep(prev => prev + 1);
    } else {
      handlePurchase();
    }
  };

  const handlePurchase = async () => {
    setIsLoading(true);
    try {
      // 1. Criar cliente no banco
      const passwordHash = await hashPassword(formData.accountPassword);
      const generatedClientId = uuidv4();

      const baseUrl = import.meta.env.VITE_APP_BASE_URL || window.location.origin;
      const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')
      const customUrl = formData.customUrl && formData.customUrl.trim().length > 0
        ? slugify(formData.customUrl)
        : slugify(formData.tradeName || formData.companyName || '');

      const { url } = await stripeService.createCheckoutSession({
        plan: (formData.selectedPlan as 'Basic' | 'Professional' | 'Enterprise'),
        client_id: generatedClientId,
        success_url: `${baseUrl}/payment/success?client_id=${generatedClientId}`,
        cancel_url: `${baseUrl}/payment/failure?client_id=${generatedClientId}`,
        customer_email: formData.responsibleEmail,
        company_name: formData.companyName,
        cnpj: formData.cnpj,
        trade_name: formData.tradeName,
        state_registration: formData.stateRegistration,
        company_email: formData.email,
        company_phone: formData.phone,
        responsible_name: formData.responsibleName,
        responsible_job_title: formData.responsibleJobTitle,
        responsible_phone: formData.responsiblePhone,
        password_hash: passwordHash,
        zip: formData.zipCode,
        address: formData.address,
        number: formData.number,
        complement: formData.complement,
        neighborhood: formData.neighborhood,
        city: formData.city,
        state: formData.state
        , custom_url: customUrl
      });
      window.location.href = url;
  
    } catch (error) {
      console.error('Erro ao processar compra:', error);
      toast.error('Erro ao processar compra. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Dados da Empresa</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="companyName">Razão Social *</Label>
            <Input
              id="companyName"
              value={formData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              placeholder="Nome da empresa"
            />
          </div>
          <div>
            <Label htmlFor="cnpj">CNPJ *</Label>
            <Input
              id="cnpj"
              value={formData.cnpj}
              onChange={(e) => handleInputChange('cnpj', e.target.value)}
              placeholder="00.000.000/0000-00"
            />
          </div>
          <div>
            <Label htmlFor="tradeName">Nome Fantasia</Label>
            <Input
              id="tradeName"
              value={formData.tradeName}
              onChange={(e) => handleInputChange('tradeName', e.target.value)}
              placeholder="Nome fantasia"
            />
          </div>
          <div>
            <Label htmlFor="stateRegistration">Inscrição Estadual</Label>
            <Input
              id="stateRegistration"
              value={formData.stateRegistration}
              onChange={(e) => handleInputChange('stateRegistration', e.target.value)}
              placeholder="000.000.000.000"
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="customUrl">URL Personalizada</Label>
            <Input
              id="customUrl"
              value={formData.customUrl || ''}
              onChange={(e) => handleInputChange('customUrl', e.target.value)}
              placeholder="nome-da-empresa"
            />
            <p className="text-xs text-muted-foreground mt-1">URL completa: aplicativo.isodoc.com.br/{(formData.customUrl || formData.tradeName || formData.companyName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Endereço</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="zipCode">CEP *</Label>
            <Input
              id="zipCode"
              value={formData.zipCode}
              onChange={(e) => handleInputChange('zipCode', e.target.value)}
              placeholder="00000-000"
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="address">Endereço *</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Rua, avenida, etc."
            />
          </div>
          <div>
            <Label htmlFor="number">Número *</Label>
            <Input
              id="number"
              value={formData.number}
              onChange={(e) => handleInputChange('number', e.target.value)}
              placeholder="123"
            />
          </div>
          <div>
            <Label htmlFor="complement">Complemento</Label>
            <Input
              id="complement"
              value={formData.complement}
              onChange={(e) => handleInputChange('complement', e.target.value)}
              placeholder="Sala, andar, etc."
            />
          </div>
          <div>
            <Label htmlFor="neighborhood">Bairro *</Label>
            <Input
              id="neighborhood"
              value={formData.neighborhood}
              onChange={(e) => handleInputChange('neighborhood', e.target.value)}
              placeholder="Nome do bairro"
            />
          </div>
          <div>
            <Label htmlFor="city">Cidade *</Label>
            <Input
              id="city"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              placeholder="Nome da cidade"
            />
          </div>
          <div>
            <Label htmlFor="state">Estado *</Label>
            <Input
              id="state"
              value={formData.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              placeholder="SP"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Dados de Contato</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="phone">Telefone *</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="(11) 3000-0000"
            />
          </div>
          <div>
            <Label htmlFor="mobile">Celular *</Label>
            <Input
              id="mobile"
              value={formData.mobile}
              onChange={(e) => handleInputChange('mobile', e.target.value)}
              placeholder="(11) 99000-0000"
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="email">Email da Empresa *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="contato@empresa.com"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Responsável pelo Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="responsibleName">Nome Completo *</Label>
            <Input
              id="responsibleName"
              value={formData.responsibleName}
              onChange={(e) => handleInputChange('responsibleName', e.target.value)}
              placeholder="Nome do responsável"
            />
          </div>
          <div>
            <Label htmlFor="responsibleJobTitle">Cargo *</Label>
            <Input
              id="responsibleJobTitle"
              value={formData.responsibleJobTitle}
              onChange={(e) => handleInputChange('responsibleJobTitle', e.target.value)}
              placeholder="Diretor de Qualidade"
            />
          </div>
          <div>
            <Label htmlFor="responsibleEmail">Email *</Label>
            <Input
              id="responsibleEmail"
              type="email"
              value={formData.responsibleEmail}
              onChange={(e) => handleInputChange('responsibleEmail', e.target.value)}
              placeholder="responsavel@empresa.com"
            />
          </div>
          <div>
            <Label htmlFor="responsiblePhone">Telefone *</Label>
            <Input
              id="responsiblePhone"
              value={formData.responsiblePhone}
              onChange={(e) => handleInputChange('responsiblePhone', e.target.value)}
              placeholder="(11) 99000-0000"
            />
          </div>
          <div>
            <Label htmlFor="accountPassword">Senha *</Label>
            <Input
              id="accountPassword"
              type="password"
              value={formData.accountPassword}
              onChange={(e) => handleInputChange('accountPassword', e.target.value)}
              placeholder="Mínimo 6 caracteres"
            />
          </div>
          <div>
            <Label htmlFor="accountPasswordConfirm">Confirmar Senha *</Label>
            <Input
              id="accountPasswordConfirm"
              type="password"
              value={formData.accountPasswordConfirm}
              onChange={(e) => handleInputChange('accountPasswordConfirm', e.target.value)}
              placeholder="Repita a senha"
            />
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Esta pessoa receberá por email as credenciais de acesso master.
        </p>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Confirmação dos Dados</h3>
        
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Plano Selecionado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-semibold text-lg">{currentPlan?.name}</h4>
                <p className="text-gray-600">Sistema completo de gestão da qualidade</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">R$ {currentPlan?.price}</div>
                <div className="text-gray-600">por mês</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dados da Empresa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><strong>Razão Social:</strong> {formData.companyName}</div>
              <div><strong>CNPJ:</strong> {formData.cnpj}</div>
              <div><strong>Email:</strong> {formData.email}</div>
              <div><strong>Telefone:</strong> {formData.phone}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Responsável</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><strong>Nome:</strong> {formData.responsibleName}</div>
              <div><strong>Email:</strong> {formData.responsibleEmail}</div>
              <div><strong>Telefone:</strong> {formData.responsiblePhone}</div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">O que acontece após o pagamento?</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Sua conta será criada automaticamente
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Credenciais de acesso enviadas por email
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Onboarding guiado para configuração inicial
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Suporte técnico para implementação
            </li>
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para a página inicial
          </Button>
          
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Finalizar Assinatura</h1>
            <p className="text-gray-600">Complete seus dados para ativar o ISODOC</p>
          </div>
          
          {/* Progress Steps */}
          <div className="flex justify-center mt-8">
            <div className="flex items-center space-x-4">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    step <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {step}
                  </div>
                  {step < 3 && (
                    <div className={`w-12 h-0.5 mx-2 ${
                      step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-center mt-2">
            <div className="flex space-x-8 text-xs text-gray-600">
              <span className={currentStep >= 1 ? 'text-blue-600 font-semibold' : ''}>
                Dados da Empresa
              </span>
              <span className={currentStep >= 2 ? 'text-blue-600 font-semibold' : ''}>
                Contato
              </span>
              <span className={currentStep >= 3 ? 'text-blue-600 font-semibold' : ''}>
                Pagamento
              </span>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>
                  {currentStep === 1 && "Dados da Empresa"}
                  {currentStep === 2 && "Informações de Contato"}
                  {currentStep === 3 && "Finalizar Compra"}
                </CardTitle>
                <CardDescription>
                  {currentStep === 1 && "Preencha os dados da sua empresa"}
                  {currentStep === 2 && "Dados de contato e responsável pelo sistema"}
                  {currentStep === 3 && "Confirme os dados e finalize a compra"}
                </CardDescription>
              </div>
              <Badge variant="outline" className="border-blue-200 text-blue-600">
                Plano {currentPlan?.name}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent>
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={() => currentStep > 1 ? setCurrentStep(prev => prev - 1) : navigate('/')}
              >
                {currentStep > 1 ? 'Voltar' : 'Cancelar'}
              </Button>
              
              <Button
                onClick={handleNextStep}
                disabled={isLoading}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {isLoading ? (
                  "Processando..."
                ) : currentStep < 3 ? (
                  "Próximo"
                ) : (
                  <>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Finalizar Compra
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
