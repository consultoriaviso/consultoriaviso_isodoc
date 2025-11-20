
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Survey = {
  id: string;
  clientName: string;
  responsibleName: string;
  email: string;
  status: string;
  sentDate: Date;
  result: string;
};

interface ResponseViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  survey: Survey;
}

export function ResponseViewDialog({ 
  open, 
  onOpenChange, 
  survey 
}: ResponseViewDialogProps) {
  const [activeTab, setActiveTab] = useState("respostas");

  // Mockado para exemplo
  const mockAnswers = [
    { 
      question: "Como você avalia a qualidade dos nossos produtos?", 
      rating: "Ótimo",
      comment: "Produtos de excelente qualidade e durabilidade."
    },
    { 
      question: "Como você avalia o nosso atendimento?", 
      rating: "Bom",
      comment: "Equipe atenciosa, mas demorou um pouco para responder às solicitações."
    },
    { 
      question: "Como você avalia o prazo de entrega?", 
      rating: "Regular",
      comment: "Entregas com atraso recorrente."
    }
  ];

  const mockAiAnalysis = "O cliente demonstra satisfação com a qualidade dos produtos, porém há pontos de melhoria relacionados ao tempo de resposta no atendimento e principalmente aos prazos de entrega que foram considerados insatisfatórios.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Respostas da Pesquisa</DialogTitle>
          <DialogDescription>
            Cliente: {survey.clientName} | Responsável: {survey.responsibleName}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="respostas" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="respostas" className="flex-1">Respostas</TabsTrigger>
            <TabsTrigger value="analise" className="flex-1">Análise IA</TabsTrigger>
            <TabsTrigger value="acoes" className="flex-1">Ações</TabsTrigger>
          </TabsList>
          
          <TabsContent value="respostas" className="space-y-4 py-4">
            {mockAnswers.map((answer, index) => (
              <div key={index} className="rounded-lg border p-4">
                <h3 className="font-medium">{answer.question}</h3>
                <div className="flex justify-between mt-2">
                  <span className="text-sm text-muted-foreground">Avaliação: <span className="font-medium">{answer.rating}</span></span>
                </div>
                <p className="mt-2 text-sm">{answer.comment}</p>
              </div>
            ))}
            
            <div className="rounded-lg border p-4">
              <h3 className="font-medium">Sugestões e comentários gerais</h3>
              <p className="mt-2 text-sm">
                Gostaria que vocês melhorassem o sistema de acompanhamento de pedidos e os prazos de entrega.
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="analise" className="py-4">
            <div className="rounded-lg border p-4">
              <h3 className="font-medium">Análise por Inteligência Artificial</h3>
              <p className="mt-2 text-sm">{mockAiAnalysis}</p>
            </div>
          </TabsContent>
          
          <TabsContent value="acoes" className="py-4">
            <div className="rounded-lg border p-4 space-y-4">
              <h3 className="font-medium">Ações Recomendadas</h3>
              <div>
                <Button variant="outline" className="w-full justify-start text-left">
                  Gerar Não Conformidade
                </Button>
              </div>
              <div>
                <Button variant="outline" className="w-full justify-start text-left">
                  Registrar Ação de Melhoria
                </Button>
              </div>
              <div>
                <Button variant="outline" className="w-full justify-start text-left">
                  Agendar Reunião com Cliente
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
