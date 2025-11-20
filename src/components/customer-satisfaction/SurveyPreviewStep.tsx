
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, CheckCircle, Clock, Users, Mail } from "lucide-react";
import { toast } from "sonner";

interface SurveyPreviewStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
  onComplete: () => void;
}

export function SurveyPreviewStep({ data, onNext, onBack, onComplete }: SurveyPreviewStepProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call to send survey
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success("Pesquisa criada e enviada com sucesso!");
      onComplete();
    } catch (error) {
      toast.error("Erro ao enviar a pesquisa. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'rating': return 'Escala de Avaliação';
      case 'text': return 'Resposta Aberta';
      case 'multipleChoice': return 'Múltipla Escolha';
      case 'yesNo': return 'Sim/Não';
      default: return type;
    }
  };

  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto bg-white">
      <div>
        <h3 className="text-lg font-medium">Revisão Final</h3>
        <p className="text-sm text-muted-foreground">
          Revise todas as informações antes de enviar a pesquisa
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <CheckCircle className="h-5 w-5 mr-2" />
                Informações da Pesquisa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <strong>Título:</strong>
                <p className="text-sm text-muted-foreground">{data.title}</p>
              </div>
              {data.description && (
                <div>
                  <strong>Descrição:</strong>
                  <p className="text-sm text-muted-foreground">{data.description}</p>
                </div>
              )}
              <div>
                <strong>Total de Perguntas:</strong>
                <span className="ml-2 text-sm">{data.questions?.length || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Users className="h-5 w-5 mr-2" />
                Destinatários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>Total de clientes:</strong> {data.recipients?.length || 0}</p>
                <div className="space-y-1">
                  {data.recipients?.slice(0, 3).map((client: any, index: number) => (
                    <div key={index} className="text-sm text-muted-foreground">
                      • {client.name} ({client.responsibleName})
                    </div>
                  ))}
                  {data.recipients?.length > 3 && (
                    <div className="text-sm text-muted-foreground">
                      • e mais {data.recipients.length - 3} clientes...
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Mail className="h-5 w-5 mr-2" />
                Configurações de E-mail
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <strong>Remetente:</strong>
                <p className="text-sm text-muted-foreground">
                  {data.emailConfig?.senderName} ({data.emailConfig?.senderEmail})
                </p>
              </div>
              <div>
                <strong>Assunto:</strong>
                <p className="text-sm text-muted-foreground">{data.emailConfig?.subject}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Clock className="h-5 w-5 mr-2" />
                Perguntas da Pesquisa
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {data.questions?.map((question: any, index: number) => (
                  <div key={question.id} className="border-l-2 border-primary pl-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Pergunta {index + 1}</span>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">
                          {getQuestionTypeLabel(question.type)}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Peso {question.weight}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{question.question}</p>
                    {question.required && (
                      <span className="text-xs text-red-600">* Obrigatória</span>
                    )}
                    {question.options && question.options.length > 0 && (
                      <div className="mt-1">
                        <span className="text-xs text-muted-foreground">
                          Opções: {question.options.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <h4 className="font-medium text-blue-900">Próximos Passos:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• E-mails serão enviados automaticamente para todos os destinatários</li>
                  <li>• Cada cliente receberá um link único para a pesquisa</li>
                  <li>• As respostas serão coletadas em tempo real</li>
                  <li>• Você poderá acompanhar o progresso no dashboard</li>
                  <li>• Relatórios de análise estarão disponíveis após as respostas</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-between pt-6 border-t">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <Button onClick={handleSend} disabled={isLoading}>
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Enviando...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Criar e Enviar Pesquisa
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
