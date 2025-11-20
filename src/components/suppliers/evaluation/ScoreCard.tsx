
import { EvaluationStatus } from "@/types/supplier";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ScoreCardProps {
  finalScore: number;
  status: EvaluationStatus;
}

export function ScoreCard({ finalScore, status }: ScoreCardProps) {
  const color = 
    status === "Approved" ? "text-green-500" :
    status === "Conditional" ? "text-amber-500" :
    "text-red-500";
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resultado da Avaliação</CardTitle>
        <CardDescription>
          Baseado na pontuação dos critérios estabelecidos
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Pontuação:</span>
          <span className="text-xl font-bold">{finalScore.toFixed(1)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Status:</span>
          <span className={`text-xl font-bold ${color}`}>
            {status === "Approved" && "Aprovado"}
            {status === "Conditional" && "Condicional"}
            {status === "Rejected" && "Rejeitado"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
