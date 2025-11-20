
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical, ArrowRight } from "lucide-react";
import { toast } from "sonner";

interface Question {
  id: string;
  type: 'rating' | 'text' | 'multipleChoice' | 'yesNo';
  question: string;
  required: boolean;
  options?: string[];
  weight: number;
}

interface SurveyFormBuilderProps {
  data: any;
  onNext: (data: any) => void;
}

export function SurveyFormBuilder({ data, onNext }: SurveyFormBuilderProps) {
  const [title, setTitle] = useState(data.title || "");
  const [description, setDescription] = useState(data.description || "");
  const [questions, setQuestions] = useState<Question[]>(data.questions || []);

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      type: 'rating',
      question: '',
      required: true,
      weight: 1
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => 
      q.id === id ? { ...q, ...updates } : q
    ));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleNext = () => {
    if (!title.trim()) {
      toast.error("O título da pesquisa é obrigatório");
      return;
    }
    
    if (questions.length === 0) {
      toast.error("Adicione pelo menos uma pergunta à pesquisa");
      return;
    }

    const incompleteQuestions = questions.filter(q => !q.question.trim());
    if (incompleteQuestions.length > 0) {
      toast.error("Todas as perguntas devem ter texto");
      return;
    }

    onNext({ title, description, questions });
  };

  const renderQuestionOptions = (question: Question) => {
    if (question.type === 'multipleChoice') {
      return (
        <div className="space-y-2">
          <Label className="text-sm">Opções de resposta:</Label>
          {(question.options || []).map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <Input
                value={option}
                onChange={(e) => {
                  const newOptions = [...(question.options || [])];
                  newOptions[index] = e.target.value;
                  updateQuestion(question.id, { options: newOptions });
                }}
                placeholder={`Opção ${index + 1}`}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const newOptions = (question.options || []).filter((_, i) => i !== index);
                  updateQuestion(question.id, { options: newOptions });
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const newOptions = [...(question.options || []), ''];
              updateQuestion(question.id, { options: newOptions });
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Opção
          </Button>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto bg-white">
      <div className="space-y-4">
        <div>
          <Label htmlFor="title">Título da Pesquisa *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Pesquisa de Satisfação do Cliente - Q1 2024"
          />
        </div>

        <div>
          <Label htmlFor="description">Descrição</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descreva o objetivo desta pesquisa de satisfação..."
            rows={3}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Perguntas da Pesquisa</h3>
          <Button onClick={addQuestion}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Pergunta
          </Button>
        </div>

        {questions.map((question, index) => (
          <Card key={question.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center">
                  <GripVertical className="h-4 w-4 mr-2 text-muted-foreground" />
                  Pergunta {index + 1}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeQuestion(question.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Pergunta *</Label>
                <Textarea
                  value={question.question}
                  onChange={(e) => updateQuestion(question.id, { question: e.target.value })}
                  placeholder="Digite sua pergunta aqui..."
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Tipo de Pergunta</Label>
                  <Select
                    value={question.type}
                    onValueChange={(value) => updateQuestion(question.id, { type: value as Question['type'] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating">Escala de Avaliação (1-5)</SelectItem>
                      <SelectItem value="text">Resposta Aberta</SelectItem>
                      <SelectItem value="multipleChoice">Múltipla Escolha</SelectItem>
                      <SelectItem value="yesNo">Sim/Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Peso da Pergunta</Label>
                  <Select
                    value={question.weight.toString()}
                    onValueChange={(value) => updateQuestion(question.id, { weight: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map(weight => (
                        <SelectItem key={weight} value={weight.toString()}>
                          Peso {weight}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id={`required-${question.id}`}
                    checked={question.required}
                    onChange={(e) => updateQuestion(question.id, { required: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor={`required-${question.id}`} className="text-sm">
                    Obrigatória
                  </Label>
                </div>
              </div>

              {renderQuestionOptions(question)}
            </CardContent>
          </Card>
        ))}

        {questions.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>Nenhuma pergunta adicionada ainda.</p>
            <p className="text-sm">Clique em "Adicionar Pergunta" para começar.</p>
          </div>
        )}
      </div>

      <div className="flex justify-end pt-6 border-t">
        <Button onClick={handleNext}>
          Avançar para Destinatários
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
