
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SatisfactionDashboard() {
  // Mock data for example
  const stats = {
    totalSurveys: 15,
    responsesReceived: 9,
    averageSatisfaction: "85%",
    pendingResponses: 6
  };

  // Mock data for satisfaction by category
  const satisfactionByCategory = [
    { category: "Qualidade do Produto", satisfaction: 90 },
    { category: "Atendimento ao Cliente", satisfaction: 85 },
    { category: "Suporte Técnico", satisfaction: 78 },
    { category: "Prazo de Entrega", satisfaction: 65 }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total de Pesquisas</CardDescription>
            <CardTitle className="text-3xl">{stats.totalSurveys}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Pesquisas enviadas no último mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Respostas Recebidas</CardDescription>
            <CardTitle className="text-3xl">{stats.responsesReceived}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Taxa de resposta: {(stats.responsesReceived / stats.totalSurveys * 100).toFixed(0)}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Satisfação Média</CardDescription>
            <CardTitle className="text-3xl">{stats.averageSatisfaction}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Baseado em todas as respostas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Respostas Pendentes</CardDescription>
            <CardTitle className="text-3xl">{stats.pendingResponses}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Pesquisas enviadas sem resposta
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Satisfação por Categoria</CardTitle>
            <CardDescription>
              Índice de satisfação dividido por categorias
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {satisfactionByCategory.map((item) => (
                <div key={item.category} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{item.category}</span>
                    <span className="text-sm font-medium">{item.satisfaction}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200">
                    <div 
                      className={`h-2 rounded-full ${
                        item.satisfaction >= 80 ? 'bg-green-500' : 
                        item.satisfaction >= 60 ? 'bg-yellow-500' : 
                        'bg-red-500'
                      }`} 
                      style={{ width: `${item.satisfaction}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Evolução da Satisfação</CardTitle>
            <CardDescription>
              Histórico dos últimos 6 meses
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              Gráfico de evolução será implementado na próxima fase
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Comentários Recentes</CardTitle>
          <CardDescription>
            Últimos comentários recebidos nas pesquisas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Empresa ABC</p>
                  <p className="text-sm text-muted-foreground">João Silva • 12/03/2024</p>
                </div>
                <div className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  Satisfeito
                </div>
              </div>
              <p className="mt-2 text-sm">
                O produto atendeu todas as nossas expectativas. O suporte técnico foi eficiente e rápido.
              </p>
            </div>

            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Consultoria 123</p>
                  <p className="text-sm text-muted-foreground">Pedro Alves • 05/03/2024</p>
                </div>
                <div className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                  Insatisfeito
                </div>
              </div>
              <p className="mt-2 text-sm">
                Tivemos problemas com os prazos de entrega que impactaram nosso cronograma. Esperávamos uma comunicação mais eficiente.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
