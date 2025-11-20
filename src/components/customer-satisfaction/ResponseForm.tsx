
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Brain, Trash } from "lucide-react";
import { AITextField } from "@/components/management-review/AITextField";
import { useHuggingFaceAI } from "@/hooks/useHuggingFaceAI";
import { toast } from "sonner";
import { getRatingColor } from "@/lib/utils";
import { SurveyAnswer } from "@/types/customer-satisfaction";

interface ResponseFormProps {
  surveyId: string;
  surveyTitle: string;
  clientId: string;
  clientName: string;
  items: Array<{
    id: string;
    question: string;
    weight: number;
  }>;
  readonly?: boolean;
}

export function ResponseForm({
  surveyId,
  surveyTitle,
  clientId,
  clientName,
  items,
  readonly = false
}: ResponseFormProps) {
  const [answers, setAnswers] = useState<SurveyAnswer[]>(
    items.map((item) => ({ itemId: item.id, rating: "Good" }))
  );
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState("");
  const { summarizeText, analyzeSentiment, isLoading } = useHuggingFaceAI();

  const handleRatingChange = (itemId: string, rating: "Excellent" | "Good" | "Fair" | "Poor") => {
    setAnswers(prev => 
      prev.map(answer => 
        answer.itemId === itemId ? { ...answer, rating } : answer
      )
    );
  };

  const handleCommentChange = (itemId: string, comment: string) => {
    setAnswers(prev => 
      prev.map(answer => 
        answer.itemId === itemId ? { ...answer, comment } : answer
      )
    );
  };

  const processWithAI = async () => {
    if (!suggestion.trim()) {
      toast.error("Digite uma sugestão para processar com IA");
      return;
    }

    try {
      const sentiment = await analyzeSentiment(suggestion);
      const summary = await summarizeText(suggestion);
      setAiAnalysis(`Sentimento: ${sentiment}, Resumo: ${summary}`);
    } catch (error) {
      console.error("Error processing with AI:", error);
      toast.error("Erro ao processar com IA");
    }
  };

  const clearAIAnalysis = () => {
    setAiAnalysis("");
  };

  const handleSubmit = () => {
    // Validate answers
    const hasEmptyComments = answers
      .filter(a => a.rating === "Poor")
      .some(a => !a.comment?.trim());

    if (hasEmptyComments) {
      toast.error("Por favor, preencha os comentários para avaliações 'Ruim'");
      return;
    }

    // In a real app, we would send the response to the server
    toast.success("Resposta enviada com sucesso");
  };

  const getRatingLabel = (rating: string) => {
    switch (rating) {
      case "Excellent": return "Ótimo";
      case "Good": return "Bom";
      case "Fair": return "Regular";
      case "Poor": return "Ruim";
      default: return rating;
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>{surveyTitle}</CardTitle>
          <p className="text-muted-foreground">Resposta para cliente: {clientName}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {items.map((item, index) => {
            const answer = answers.find(a => a.itemId === item.id);
            const shouldShowComment = answer?.rating === "Poor";

            return (
              <div key={item.id} className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="font-medium">{item.question}</Label>
                  <Badge variant="outline">Peso: {item.weight}</Badge>
                </div>
                
                {readonly ? (
                  <div className="pl-6">
                    <Badge className={getRatingColor(answer?.rating || "Good")}>
                      {getRatingLabel(answer?.rating || "Good")}
                    </Badge>
                    
                    {answer?.comment && (
                      <div className="mt-2 p-3 bg-gray-50 rounded-md">
                        {answer.comment}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <RadioGroup
                      value={answer?.rating}
                      onValueChange={(value) => handleRatingChange(item.id, value as any)}
                      className="flex space-x-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Excellent" id={`excellent-${item.id}`} />
                        <Label htmlFor={`excellent-${item.id}`}>Ótimo</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Good" id={`good-${item.id}`} />
                        <Label htmlFor={`good-${item.id}`}>Bom</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Fair" id={`fair-${item.id}`} />
                        <Label htmlFor={`fair-${item.id}`}>Regular</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Poor" id={`poor-${item.id}`} />
                        <Label htmlFor={`poor-${item.id}`}>Ruim</Label>
                      </div>
                    </RadioGroup>

                    {shouldShowComment && (
                      <div className="ml-6">
                        <Label htmlFor={`comment-${item.id}`} className="mb-2 block text-sm">
                          Por favor, explique por que sua avaliação foi "Ruim"
                        </Label>
                        <Textarea
                          id={`comment-${item.id}`}
                          value={answer?.comment || ""}
                          onChange={(e) => handleCommentChange(item.id, e.target.value)}
                          placeholder="Descreva o motivo da avaliação negativa..."
                          rows={3}
                        />
                      </div>
                    )}
                  </>
                )}

                {index < items.length - 1 && <Separator />}
              </div>
            );
          })}

          <Separator />

          {readonly ? (
            <>
              {suggestion && (
                <div>
                  <Label className="font-medium">Sugestão de Melhoria</Label>
                  <div className="p-3 bg-gray-50 rounded-md mt-2">
                    {suggestion}
                  </div>
                </div>
              )}
              
              {aiAnalysis && (
                <div className="mt-4">
                  <Label className="font-medium">Análise por IA</Label>
                  <div className="p-3 bg-blue-50 rounded-md mt-2">
                    {aiAnalysis}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="suggestion-check"
                  checked={showSuggestion}
                  onCheckedChange={(checked) => setShowSuggestion(!!checked)}
                />
                <Label htmlFor="suggestion-check">Deseja fazer uma sugestão de melhoria?</Label>
              </div>

              {showSuggestion && (
                <AITextField
                  label="Sugestão de Melhoria"
                  value={suggestion}
                  onChange={setSuggestion}
                  onAIProcess={processWithAI}
                  onClear={clearAIAnalysis}
                  aiResult={aiAnalysis}
                  isLoading={isLoading}
                  placeholder="Compartilhe suas ideias para melhorarmos nossos produtos/serviços..."
                  rows={4}
                />
              )}

              <div className="flex justify-end mt-6">
                <Button onClick={handleSubmit}>Enviar Resposta</Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
