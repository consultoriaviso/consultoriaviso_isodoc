
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Eye } from "lucide-react";
import { toast } from "sonner";

interface SurveyEmailStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function SurveyEmailStep({ data, onNext, onBack }: SurveyEmailStepProps) {
  const [emailConfig, setEmailConfig] = useState({
    subject: data.emailConfig?.subject || "Pesquisa de Satisfação - Sua opinião é importante!",
    message: data.emailConfig?.message || "",
    senderName: data.emailConfig?.senderName || "",
    senderEmail: data.emailConfig?.senderEmail || "",
    ...data.emailConfig
  });
  const [showPreview, setShowPreview] = useState(false);

  const defaultMessage = `Prezado(a) {CLIENTE_NOME},

Esperamos que esteja bem!

Como parte do nosso compromisso com a melhoria contínua e qualidade dos nossos serviços, conforme os requisitos da ISO 9001:2015, gostaríamos de convidar você a participar da nossa pesquisa de satisfação.

Sua opinião é extremamente valiosa para nós e nos ajudará a aprimorar nossos processos e serviços para melhor atendê-lo.

A pesquisa levará apenas alguns minutos para ser concluída.

Clique no link abaixo para acessar a pesquisa:
{LINK_PESQUISA}

Agradecemos antecipadamente pela sua participação!

Atenciosamente,
{REMETENTE_NOME}
{EMPRESA_NOME}`;

  const handleNext = () => {
    if (!emailConfig.subject.trim()) {
      toast.error("O assunto do e-mail é obrigatório");
      return;
    }
    
    if (!emailConfig.senderName.trim()) {
      toast.error("O nome do remetente é obrigatório");
      return;
    }
    
    if (!emailConfig.senderEmail.trim()) {
      toast.error("O e-mail do remetente é obrigatório");
      return;
    }

    const finalMessage = emailConfig.message || defaultMessage;
    
    onNext({ 
      emailConfig: {
        ...emailConfig,
        message: finalMessage
      }
    });
  };

  const generatePreview = () => {
    const message = emailConfig.message || defaultMessage;
    return message
      .replace('{CLIENTE_NOME}', 'João Silva')
      .replace('{REMETENTE_NOME}', emailConfig.senderName || '[Nome do Remetente]')
      .replace('{EMPRESA_NOME}', '[Nome da Empresa]')
      .replace('{LINK_PESQUISA}', 'https://exemplo.com/pesquisa/abc123');
  };

  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto bg-white">
      <div>
        <h3 className="text-lg font-medium">Configuração do E-mail</h3>
        <p className="text-sm text-muted-foreground">
          Configure o e-mail que será enviado aos clientes com o link da pesquisa
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="senderName">Nome do Remetente *</Label>
            <Input
              id="senderName"
              value={emailConfig.senderName}
              onChange={(e) => setEmailConfig({ ...emailConfig, senderName: e.target.value })}
              placeholder="Seu nome ou nome da empresa"
            />
          </div>

          <div>
            <Label htmlFor="senderEmail">E-mail do Remetente *</Label>
            <Input
              id="senderEmail"
              type="email"
              value={emailConfig.senderEmail}
              onChange={(e) => setEmailConfig({ ...emailConfig, senderEmail: e.target.value })}
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <Label htmlFor="subject">Assunto do E-mail *</Label>
            <Input
              id="subject"
              value={emailConfig.subject}
              onChange={(e) => setEmailConfig({ ...emailConfig, subject: e.target.value })}
              placeholder="Assunto do e-mail"
            />
          </div>

          <div>
            <Label htmlFor="message">Mensagem do E-mail</Label>
            <Textarea
              id="message"
              value={emailConfig.message}
              onChange={(e) => setEmailConfig({ ...emailConfig, message: e.target.value })}
              placeholder="Se deixado vazio, será usada uma mensagem padrão..."
              rows={10}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Variáveis disponíveis: {'{CLIENTE_NOME}'}, {'{REMETENTE_NOME}'}, {'{EMPRESA_NOME}'}, {'{LINK_PESQUISA}'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Pré-visualização do E-mail</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
            >
              <Eye className="h-4 w-4 mr-2" />
              {showPreview ? 'Ocultar' : 'Mostrar'} Preview
            </Button>
          </div>

          {showPreview && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  <strong>Para:</strong> cliente@exemplo.com
                </CardTitle>
                <CardTitle className="text-sm">
                  <strong>De:</strong> {emailConfig.senderEmail || '[email do remetente]'}
                </CardTitle>
                <CardTitle className="text-sm">
                  <strong>Assunto:</strong> {emailConfig.subject || '[assunto do email]'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-line text-sm bg-gray-50 p-4 rounded">
                  {generatePreview()}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Informações Importantes</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p>• O link da pesquisa será gerado automaticamente para cada cliente</p>
              <p>• Cada cliente receberá um link único para evitar respostas duplicadas</p>
              <p>• O sistema registrará quando o e-mail foi enviado e aberto</p>
              <p>• Lembretes automáticos podem ser configurados nas configurações</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-between pt-6 border-t">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <Button onClick={handleNext}>
          Avançar para Revisão
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
