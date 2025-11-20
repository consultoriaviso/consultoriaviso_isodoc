import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const EmailTemplates = () => {
  const [welcomeTemplate, setWelcomeTemplate] = useState({
    subject: "Bem-vindo ao ISODOC - Comece sua jornada na gestão da qualidade!",
    content: `Olá {nome},

Estamos muito felizes em ter você conosco no ISODOC!

Seu período de teste gratuito de 14 dias acaba de começar. Durante este período, você terá acesso completo a todas as funcionalidades da nossa plataforma de gestão da qualidade.

Para começar:
1. Complete seu perfil
2. Explore o painel de controle
3. Adicione os primeiros documentos
4. Convide sua equipe

Se precisar de ajuda, não hesite em responder este email ou usar nosso sistema de suporte.

Bem-vindo à bordo!

Equipe ISODOC`
  });

  const [expirationTemplate, setExpirationTemplate] = useState({
    subject: "Seu período de teste no ISODOC está prestes a expirar",
    content: `Olá {nome},

Gostaríamos de informar que seu período de teste gratuito do ISODOC terminará em {dias_restantes} dias.

Para continuar aproveitando todos os benefícios da nossa plataforma sem interrupções, recomendamos que escolha um de nossos planos:

- Plano Básico: R$99/mês
- Plano Empresarial: R$199/mês
- Plano Enterprise: R$349/mês

Clique no botão abaixo para selecionar seu plano e garantir a continuidade do seu acesso:

[ESCOLHER MEU PLANO]

Se precisar de ajuda para decidir qual plano é o ideal para sua empresa, estamos à disposição para conversar.

Atenciosamente,
Equipe ISODOC`
  });

  const [paymentTemplate, setPaymentTemplate] = useState({
    subject: "Confirmação de Pagamento - ISODOC",
    content: `Olá {nome},

Obrigado por seu pagamento!

Este email confirma que recebemos seu pagamento referente ao plano {plano} do ISODOC.

Detalhes da transação:
- Data: {data_pagamento}
- Valor: R${"valor"}
- Método de pagamento: {metodo_pagamento}
- Próxima cobrança: {proxima_cobranca}

Sua fatura está disponível para download através do link abaixo:
[BAIXAR FATURA]

Agradecemos a confiança em nossos serviços!

Atenciosamente,
Equipe ISODOC`
  });

  const handleSave = (template: string) => {
    toast.success(`Template de email "${template}" salvo com sucesso!`);
  };

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <AdminSidebar />
          <main className="flex-1 overflow-y-auto bg-secondary p-6">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => window.location.assign('/dashboard')} className="text-muted-foreground hover:text-foreground flex items-center">
                <span className="mr-2">◀</span> Voltar ao Painel de Controle
              </button>
              <div></div>
            </div>
            <h1 className="text-2xl font-bold mb-6">Templates de Email</h1>
            
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Gestão de Templates de Email</CardTitle>
                <CardDescription>
                  Personalize os emails automáticos enviados aos seus clientes em diferentes momentos da jornada.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="welcome">
                  <TabsList className="w-full mb-6">
                    <TabsTrigger value="welcome" className="flex-1">Boas-vindas</TabsTrigger>
                    <TabsTrigger value="expiration" className="flex-1">Vencimento de Trial</TabsTrigger>
                    <TabsTrigger value="payment" className="flex-1">Confirmação de Pagamento</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="welcome">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium mb-2">Assunto do Email</h3>
                        <Input 
                          value={welcomeTemplate.subject}
                          onChange={(e) => setWelcomeTemplate({...welcomeTemplate, subject: e.target.value})}
                        />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium mb-2">Conteúdo do Email</h3>
                        <p className="text-xs text-muted-foreground mb-2">
                          Use {"{nome}"} para inserir o nome do cliente e outros campos dinâmicos como {"{empresa}"}.
                        </p>
                        <Textarea 
                          rows={15}
                          value={welcomeTemplate.content}
                          onChange={(e) => setWelcomeTemplate({...welcomeTemplate, content: e.target.value})}
                          className="font-mono text-sm"
                        />
                      </div>
                      <div className="flex justify-end">
                        <Button onClick={() => handleSave("Boas-vindas")}>Salvar Template</Button>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="expiration">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium mb-2">Assunto do Email</h3>
                        <Input 
                          value={expirationTemplate.subject}
                          onChange={(e) => setExpirationTemplate({...expirationTemplate, subject: e.target.value})}
                        />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium mb-2">Conteúdo do Email</h3>
                        <p className="text-xs text-muted-foreground mb-2">
                          Use {"{nome}"} para inserir o nome do cliente e {"{dias_restantes}"} para os dias restantes de trial.
                        </p>
                        <Textarea 
                          rows={15}
                          value={expirationTemplate.content}
                          onChange={(e) => setExpirationTemplate({...expirationTemplate, content: e.target.value})}
                          className="font-mono text-sm"
                        />
                      </div>
                      <div className="flex justify-end">
                        <Button onClick={() => handleSave("Vencimento de Trial")}>Salvar Template</Button>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="payment">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium mb-2">Assunto do Email</h3>
                        <Input 
                          value={paymentTemplate.subject}
                          onChange={(e) => setPaymentTemplate({...paymentTemplate, subject: e.target.value})}
                        />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium mb-2">Conteúdo do Email</h3>
                        <p className="text-xs text-muted-foreground mb-2">
                          Use {"{nome}"}, {"{plano}"}, {"{data_pagamento}"}, {"{valor}"}, {"{metodo_pagamento}"} e {"{proxima_cobranca}"}.
                        </p>
                        <Textarea 
                          rows={15}
                          value={paymentTemplate.content}
                          onChange={(e) => setPaymentTemplate({...paymentTemplate, content: e.target.value})}
                          className="font-mono text-sm"
                        />
                      </div>
                      <div className="flex justify-end">
                        <Button onClick={() => handleSave("Confirmação de Pagamento")}>Salvar Template</Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default EmailTemplates;
