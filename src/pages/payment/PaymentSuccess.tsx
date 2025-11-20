import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const clientId = searchParams.get('client_id');
  const [isLoading, setIsLoading] = useState(true);
  const [credentials, setCredentials] = useState<any>(null);

  useEffect(() => {
    const checkPaymentAndGetCredentials = async () => {
      if (!clientId) return;
      
      try {
        // Verificar se o pagamento foi processado
        const { data: client } = await supabase
          .from('clients')
          .select('subscription_status, payment_status')
          .eq('id', clientId)
          .single();

        if (client?.subscription_status === 'active') {
          // Buscar credenciais do usuário master
          const { data: user } = await supabase
            .from('users_auth')
            .select('username, email')
            .eq('client_id', clientId)
            .eq('role', 'master')
            .single();
            
          setCredentials(user);
        }
      } catch (error) {
        console.error('Erro ao verificar pagamento:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkPaymentAndGetCredentials();
  }, [clientId]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <CardTitle className="text-2xl text-green-600">Pagamento Aprovado!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <p className="text-center">Processando seu pagamento...</p>
          ) : credentials ? (
            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">Pagamento confirmado</h3>
                <p>
                  As credenciais foram enviadas para <strong>{credentials.email}</strong>.
                  Use o e-mail informado e a senha definida no cadastro.
                </p>
              </div>
              <p className="text-sm text-gray-600">
                Guarde essas informações em local seguro. Você receberá um email com instruções para alterar sua senha.
              </p>
            </div>
          ) : (
            <p className="text-center text-orange-600">
              Pagamento em processamento. Você receberá as credenciais por email em breve.
            </p>
          )}
          
          <Button 
            onClick={() => navigate('/auth')} 
            className="w-full"
          >
            Fazer Login
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
