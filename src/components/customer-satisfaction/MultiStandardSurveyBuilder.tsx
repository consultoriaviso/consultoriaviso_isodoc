
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { StandardSelector } from "./StandardSelector";
import { SurveyTypeSelector } from "./SurveyTypeSelector";
import { useMultiStandardSatisfaction } from "@/hooks/useMultiStandardSatisfaction";
import { 
  SatisfactionStandard, 
  SurveyType,
  SurveyQuestionTemplate 
} from "@/types/multi-standard-satisfaction";

interface MultiStandardSurveyBuilderProps {
  data: any;
  onNext: (data: any) => void;
}

export function MultiStandardSurveyBuilder({ data, onNext }: MultiStandardSurveyBuilderProps) {
  const [title, setTitle] = useState(data.title || "");
  const [description, setDescription] = useState(data.description || "");
  const [applicableStandards, setApplicableStandards] = useState<SatisfactionStandard[]>(
    data.applicable_standards || []
  );
  const [surveyType, setSurveyType] = useState<SurveyType>(
    data.survey_type || 'customer_satisfaction'
  );
  const [customQuestions, setCustomQuestions] = useState(data.custom_questions || []);

  const { getTemplatesByStandardAndType } = useMultiStandardSatisfaction();

  // Gerar questionário automaticamente baseado nas normas e tipo selecionados
  const generateAutoQuestions = () => {
    if (applicableStandards.length === 0) {
      toast.error("Selecione ao menos uma norma aplicável");
      return;
    }

    const templates: SurveyQuestionTemplate[] = [];
    
    applicableStandards.forEach(standard => {
      const standardTemplates = getTemplatesByStandardAndType(standard, surveyType);
      templates.push(...standardTemplates);
    });

    if (templates.length === 0) {
      toast.warning("Nenhum template encontrado para as normas e tipo selecionados");
      return;
    }

    // Converter templates em questões
    const autoQuestions = templates.map(template => ({
      id: template.id,
      type: template.question_type,
      question: template.question_text,
      required: template.is_mandatory,
      weight: template.weight,
      options: template.options || [],
      category: template.category,
      standard: template.standard
    }));

    setCustomQuestions(autoQuestions);
    toast.success(`${autoQuestions.length} perguntas geradas automaticamente`);
  };

  const getSurveyTypeContext = () => {
    switch (surveyType) {
      case 'environmental_awareness':
        return {
          title: "Pesquisa de Consciência Ambiental",
          description: "Avalie o conhecimento e engajamento dos colaboradores em questões ambientais",
          focus: "Aspectos ambientais, práticas sustentáveis e consciência ambiental"
        };
      case 'community_impact':
        return {
          title: "Pesquisa de Impacto na Comunidade",
          description: "Colete feedback da comunidade local sobre os impactos ambientais",
          focus: "Ruído, odores, qualidade ambiental e relacionamento comunitário"
        };
      case 'safety_climate':
        return {
          title: "Pesquisa de Clima de Segurança",
          description: "Avalie a percepção dos trabalhadores sobre segurança no trabalho",
          focus: "Percepção de riscos, confiança em EPIs e cultura de segurança"
        };
      case 'working_conditions':
        return {
          title: "Pesquisa de Condições de Trabalho",
          description: "Avalie a satisfação com o ambiente e condições de trabalho",
          focus: "Ergonomia, conforto, jornada e ambiente físico"
        };
      default:
        return {
          title: "Pesquisa de Satisfação",
          description: "Pesquisa tradicional de satisfação do cliente",
          focus: "Qualidade de produtos/serviços e atendimento"
        };
    }
  };

  const handleNext = () => {
    if (!title.trim()) {
      toast.error("O título da pesquisa é obrigatório");
      return;
    }
    
    if (applicableStandards.length === 0) {
      toast.error("Selecione pelo menos uma norma aplicável");
      return;
    }

    if (customQuestions.length === 0) {
      toast.error("Adicione pelo menos uma pergunta à pesquisa");
      return;
    }

    onNext({ 
      title, 
      description, 
      applicable_standards: applicableStandards,
      survey_type: surveyType,
      custom_questions: customQuestions 
    });
  };

  const context = getSurveyTypeContext();

  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto bg-white">
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StandardSelector
            selectedStandards={applicableStandards}
            onChange={setApplicableStandards}
          />
          
          <SurveyTypeSelector
            selectedType={surveyType}
            applicableStandards={applicableStandards}
            onChange={setSurveyType}
          />
        </div>

        {applicableStandards.length > 0 && (
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-blue-800">
                {context.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-700 mb-2">{context.description}</p>
              <p className="text-xs text-blue-600">
                <strong>Foco:</strong> {context.focus}
              </p>
            </CardContent>
          </Card>
        )}

        <div>
          <Label htmlFor="title">Título da Pesquisa *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={context.title}
          />
        </div>

        <div>
          <Label htmlFor="description">Descrição</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={context.description}
            rows={3}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Perguntas da Pesquisa</h3>
          <Button 
            onClick={generateAutoQuestions}
            variant="outline"
            disabled={applicableStandards.length === 0}
          >
            <Wand2 className="h-4 w-4 mr-2" />
            Gerar Automaticamente
          </Button>
        </div>

        {customQuestions.length > 0 ? (
          <div className="space-y-3">
            {customQuestions.map((question: any, index: number) => (
              <Card key={question.id || index} className="bg-gray-50">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-sm mb-1">
                        Pergunta {index + 1}
                        {question.standard && (
                          <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                            {question.standard.replace('_', ' ')}
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-700 mb-2">{question.question}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Tipo: {question.type}</span>
                        <span>Peso: {question.weight}</span>
                        {question.required && <span className="text-red-500">Obrigatória</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground bg-gray-50 rounded-lg">
            <p>Nenhuma pergunta adicionada ainda.</p>
            <p className="text-sm">
              Selecione as normas e clique em "Gerar Automaticamente" para criar o questionário.
            </p>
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
