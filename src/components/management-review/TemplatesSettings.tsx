
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save, FileText, Download, Upload } from "lucide-react";
import { toast } from "sonner";

interface TemplatesSettingsProps {
  onBack: () => void;
}

export function TemplatesSettings({ onBack }: TemplatesSettingsProps) {
  const [selectedTemplate, setSelectedTemplate] = useState("agenda");
  const [templateContent, setTemplateContent] = useState(`
# AGENDA DE ANÁLISE CRÍTICA PELA DIREÇÃO

**Data:** {data}
**Participantes:** {participantes}

## 1. SITUAÇÃO DAS AÇÕES DA ANÁLISE ANTERIOR
{acoes_anteriores}

## 2. MUDANÇAS INTERNAS E EXTERNAS
{contexto_organizacional}

## 3. SATISFAÇÃO DO CLIENTE
{feedback_cliente}

## 4. DESEMPENHO DOS PROCESSOS
{desempenho_processos}

## 5. CONFORMIDADE DE PRODUTOS/SERVIÇOS
{conformidade_produtos}

## 6. NÃO CONFORMIDADES E AÇÕES CORRETIVAS
{nao_conformidades}

## 7. RESULTADOS DE MONITORAMENTO
{resultados_monitoramento}

## 8. RESULTADOS DE AUDITORIAS
{resultados_auditorias}

## 9. DESEMPENHO DE FORNECEDORES
{desempenho_fornecedores}

## 10. ADEQUAÇÃO DE RECURSOS
{adequacao_recursos}

## 11. EFICÁCIA DAS AÇÕES PARA RISCOS
{eficacia_riscos}

## 12. OPORTUNIDADES DE MELHORIA
{oportunidades_melhoria}

## 13. DECISÕES E AÇÕES
{decisoes_acoes}
  `);

  const templates = [
    { value: "agenda", label: "Modelo de Agenda" },
    { value: "report", label: "Modelo de Relatório" },
    { value: "action-plan", label: "Modelo de Plano de Ação" },
    { value: "minutes", label: "Modelo de Ata" }
  ];

  const handleSave = () => {
    // Aqui seria implementada a lógica para salvar o template
    toast.success("Template salvo com sucesso!");
  };

  const handleExport = () => {
    // Aqui seria implementada a lógica para exportar o template
    toast.success("Template exportado com sucesso!");
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-6 px-4 max-h-screen overflow-y-auto bg-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="p-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar ao Painel de Controle
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Editar Modelos</h1>
              <p className="text-muted-foreground">Personalize os modelos de documentos da análise crítica</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Seleção de Template
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="template-select">Selecione o template para editar</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((template) => (
                      <SelectItem key={template.value} value={template.value}>
                        {template.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex space-x-2">
                <Button variant="outline" onClick={handleExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Exportar Template
                </Button>
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" />
                  Importar Template
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Editor de Template</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="template-content">Conteúdo do Template</Label>
                <Textarea
                  id="template-content"
                  value={templateContent}
                  onChange={(e) => setTemplateContent(e.target.value)}
                  rows={20}
                  className="font-mono"
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Use as variáveis entre chaves {"{}"} para inserir dados automaticamente
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Variáveis Disponíveis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div>
                  <strong>Informações Básicas:</strong>
                  <ul className="list-disc list-inside text-muted-foreground">
                    <li>{"{data}"}</li>
                    <li>{"{participantes}"}</li>
                    <li>{"{responsavel}"}</li>
                  </ul>
                </div>
                <div>
                  <strong>Entradas da Análise:</strong>
                  <ul className="list-disc list-inside text-muted-foreground">
                    <li>{"{acoes_anteriores}"}</li>
                    <li>{"{contexto_organizacional}"}</li>
                    <li>{"{feedback_cliente}"}</li>
                    <li>{"{desempenho_processos}"}</li>
                  </ul>
                </div>
                <div>
                  <strong>Saídas da Análise:</strong>
                  <ul className="list-disc list-inside text-muted-foreground">
                    <li>{"{decisoes_acoes}"}</li>
                    <li>{"{oportunidades_melhoria}"}</li>
                    <li>{"{recursos_necessarios}"}</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={onBack}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Salvar Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
