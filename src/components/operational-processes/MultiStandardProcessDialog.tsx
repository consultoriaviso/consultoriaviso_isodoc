import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Award, Leaf, Shield, Plus, X, AlertCircle, FileText, Users, Target } from "lucide-react";
import { Process, ISOStandard, ProcessStatus } from "@/types/operational-processes";

interface MultiStandardProcessDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (process: Partial<Process>) => Promise<void>;
  process?: Process | null;
  isLoading?: boolean;
}

const standardConfig = {
  ISO_9001: {
    name: "ISO 9001",
    description: "Sistema de Gestão da Qualidade",
    color: "hsl(var(--primary))",
    icon: Award,
    bgClass: "bg-gradient-to-br from-blue-50 to-blue-100",
    borderClass: "border-blue-200"
  },
  ISO_14001: {
    name: "ISO 14001", 
    description: "Sistema de Gestão Ambiental",
    color: "hsl(142, 76%, 36%)",
    icon: Leaf,
    bgClass: "bg-gradient-to-br from-green-50 to-green-100",
    borderClass: "border-green-200"
  },
  ISO_45001: {
    name: "ISO 45001",
    description: "Sistema de Gestão de SSO",
    color: "hsl(48, 96%, 53%)",
    icon: Shield,
    bgClass: "bg-gradient-to-br from-yellow-50 to-yellow-100",
    borderClass: "border-yellow-200"
  }
};

export function MultiStandardProcessDialog({ 
  isOpen, 
  onClose, 
  onSave, 
  process, 
  isLoading = false 
}: MultiStandardProcessDialogProps) {
  const [formData, setFormData] = useState<Partial<Process>>({
    title: '',
    name: '',
    code: '',
    description: '',
    category: '',
    status: 'draft' as ProcessStatus,
    applicable_standards: ['ISO_9001'] as ISOStandard[],
    objective: '',
    scope: '',
    activities: '',
    controls: '',
    metrics: '',
    resources: '',
    inputs: [],
    outputs: [],
    risks: [],
    opportunities: [],
    environmental_aspects: [],
    environmental_impacts: [],
    safety_hazards: [],
    safety_risks: [],
    legal_requirements: [],
    stakeholders: [],
    competency_requirements: []
  });

  const [activeTab, setActiveTab] = useState("basic");
  const [environmentalAspect, setEnvironmentalAspect] = useState("");
  const [safetyHazard, setSafetyHazard] = useState("");
  const [legalRequirement, setLegalRequirement] = useState("");

  useEffect(() => {
    if (process) {
      setFormData({
        ...process,
        applicable_standards: process.applicable_standards || ['ISO_9001'],
        inputs: process.inputs || [],
        outputs: process.outputs || [],
        risks: process.risks || [],
        opportunities: process.opportunities || [],
        environmental_aspects: process.environmental_aspects || [],
        environmental_impacts: process.environmental_impacts || [],
        safety_hazards: process.safety_hazards || [],
        safety_risks: process.safety_risks || [],
        legal_requirements: process.legal_requirements || [],
        stakeholders: process.stakeholders || [],
        competency_requirements: process.competency_requirements || []
      });
    } else {
      setFormData({
        title: '',
        name: '',
        code: '',
        description: '',
        category: '',
        status: 'draft' as ProcessStatus,
        applicable_standards: ['ISO_9001'] as ISOStandard[],
        objective: '',
        scope: '',
        activities: '',
        controls: '',
        metrics: '',
        resources: '',
        inputs: [],
        outputs: [],
        risks: [],
        opportunities: [],
        environmental_aspects: [],
        environmental_impacts: [],
        safety_hazards: [],
        safety_risks: [],
        legal_requirements: [],
        stakeholders: [],
        competency_requirements: []
      });
    }
  }, [process]);

  const handleStandardToggle = (standard: ISOStandard) => {
    const currentStandards = formData.applicable_standards || [];
    if (currentStandards.includes(standard)) {
      setFormData({
        ...formData,
        applicable_standards: currentStandards.filter(s => s !== standard)
      });
    } else {
      setFormData({
        ...formData,
        applicable_standards: [...currentStandards, standard]
      });
    }
  };

  const addArrayItem = (field: string, value: string) => {
    if (value.trim()) {
      const currentArray = (formData as any)[field] || [];
      setFormData({
        ...formData,
        [field]: [...currentArray, value.trim()]
      });
    }
  };

  const removeArrayItem = (field: string, index: number) => {
    const currentArray = (formData as any)[field] || [];
    setFormData({
      ...formData,
      [field]: currentArray.filter((_: any, i: number) => i !== index)
    });
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.code || !formData.description) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    if (!formData.applicable_standards || formData.applicable_standards.length === 0) {
      toast.error("Selecione pelo menos uma norma aplicável");
      return;
    }

    try {
      await onSave(formData);
      onClose();
      toast.success(process ? "Processo atualizado com sucesso!" : "Processo criado com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar processo");
    }
  };

  const isStandardSelected = (standard: ISOStandard) => {
    return formData.applicable_standards?.includes(standard) || false;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>{process ? "Editar Processo" : "Novo Processo"}</span>
          </DialogTitle>
          <DialogDescription>
            Configure o processo operacional com suporte multi-norma (ISO 9001, ISO 14001, ISO 45001)
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Básico</TabsTrigger>
              <TabsTrigger value="standards">Normas</TabsTrigger>
              <TabsTrigger value="details">Detalhes</TabsTrigger>
              <TabsTrigger value="integration">Integração</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Nome do processo"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="code">Código *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="Código único do processo"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Categoria</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="operacional">Operacional</SelectItem>
                      <SelectItem value="administrativo">Administrativo</SelectItem>
                      <SelectItem value="financeiro">Financeiro</SelectItem>
                      <SelectItem value="producao">Produção</SelectItem>
                      <SelectItem value="qualidade">Qualidade</SelectItem>
                      <SelectItem value="rh">Recursos Humanos</SelectItem>
                      <SelectItem value="vendas">Vendas</SelectItem>
                      <SelectItem value="suporte">Suporte</SelectItem>
                      <SelectItem value="ti">Tecnologia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as ProcessStatus })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status do processo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Rascunho</SelectItem>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="archived">Arquivado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descreva o processo operacional"
                  rows={4}
                />
              </div>
            </TabsContent>

            <TabsContent value="standards" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-medium">Normas Aplicáveis *</Label>
                  <p className="text-sm text-muted-foreground">Selecione as normas que se aplicam a este processo</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {Object.entries(standardConfig).map(([standard, config]) => {
                    const IconComponent = config.icon;
                    const isSelected = isStandardSelected(standard as ISOStandard);
                    
                    return (
                      <Card 
                        key={standard}
                        className={`cursor-pointer transition-all duration-200 ${
                          isSelected 
                            ? `${config.bgClass} ${config.borderClass} shadow-md` 
                            : "hover:bg-muted/50"
                        }`}
                        onClick={() => handleStandardToggle(standard as ISOStandard)}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Checkbox 
                                checked={isSelected}
                                onChange={() => handleStandardToggle(standard as ISOStandard)}
                              />
                              <IconComponent 
                                className="h-5 w-5" 
                                style={{ color: isSelected ? config.color : 'hsl(var(--muted-foreground))' }}
                              />
                              <div>
                                <CardTitle className="text-lg">{config.name}</CardTitle>
                                <CardDescription>{config.description}</CardDescription>
                              </div>
                            </div>
                            {isSelected && (
                              <Badge 
                                className="ml-2" 
                                style={{ backgroundColor: config.color }}
                              >
                                Selecionada
                              </Badge>
                            )}
                          </div>
                        </CardHeader>
                      </Card>
                    );
                  })}
                </div>

                {/* Campos específicos por norma */}
                {isStandardSelected("ISO_14001") && (
                  <Card className="bg-green-50 border-green-200">
                    <CardHeader>
                      <CardTitle className="text-green-800 flex items-center space-x-2">
                        <Leaf className="h-4 w-4" />
                        <span>Campos Ambientais (ISO 14001)</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>Aspectos Ambientais</Label>
                        <div className="flex space-x-2">
                          <Input
                            value={environmentalAspect}
                            onChange={(e) => setEnvironmentalAspect(e.target.value)}
                            placeholder="Ex: Geração de resíduos"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                addArrayItem('environmental_aspects', environmentalAspect);
                                setEnvironmentalAspect('');
                              }
                            }}
                          />
                          <Button 
                            type="button" 
                            size="sm"
                            onClick={() => {
                              addArrayItem('environmental_aspects', environmentalAspect);
                              setEnvironmentalAspect('');
                            }}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(formData.environmental_aspects || []).map((aspect, index) => (
                            <Badge key={index} variant="secondary" className="bg-green-100 text-green-800">
                              {aspect}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-4 w-4 p-0 ml-1 hover:bg-green-200"
                                onClick={() => removeArrayItem('environmental_aspects', index)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {isStandardSelected("ISO_45001") && (
                  <Card className="bg-yellow-50 border-yellow-200">
                    <CardHeader>
                      <CardTitle className="text-yellow-800 flex items-center space-x-2">
                        <Shield className="h-4 w-4" />
                        <span>Campos de Segurança (ISO 45001)</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>Perigos de Segurança</Label>
                        <div className="flex space-x-2">
                          <Input
                            value={safetyHazard}
                            onChange={(e) => setSafetyHazard(e.target.value)}
                            placeholder="Ex: Trabalho em altura"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                addArrayItem('safety_hazards', safetyHazard);
                                setSafetyHazard('');
                              }
                            }}
                          />
                          <Button 
                            type="button" 
                            size="sm"
                            onClick={() => {
                              addArrayItem('safety_hazards', safetyHazard);
                              setSafetyHazard('');
                            }}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(formData.safety_hazards || []).map((hazard, index) => (
                            <Badge key={index} variant="secondary" className="bg-yellow-100 text-yellow-800">
                              {hazard}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-4 w-4 p-0 ml-1 hover:bg-yellow-200"
                                onClick={() => removeArrayItem('safety_hazards', index)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="details" className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="objective">Objetivo</Label>
                  <Textarea
                    id="objective"
                    value={formData.objective}
                    onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                    placeholder="Qual o objetivo deste processo?"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scope">Escopo</Label>
                  <Textarea
                    id="scope"
                    value={formData.scope}
                    onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    placeholder="Qual o escopo de aplicação?"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="activities">Atividades</Label>
                  <Textarea
                    id="activities"
                    value={formData.activities}
                    onChange={(e) => setFormData({ ...formData, activities: e.target.value })}
                    placeholder="Descreva as principais atividades"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="controls">Controles</Label>
                  <Textarea
                    id="controls"
                    value={formData.controls}
                    onChange={(e) => setFormData({ ...formData, controls: e.target.value })}
                    placeholder="Quais são os controles aplicados?"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metrics">Métricas</Label>
                  <Textarea
                    id="metrics"
                    value={formData.metrics}
                    onChange={(e) => setFormData({ ...formData, metrics: e.target.value })}
                    placeholder="Como o processo é medido?"
                    rows={2}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="integration" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-4 w-4" />
                    <span>Pontos de Integração</span>
                  </CardTitle>
                  <CardDescription>
                    Configure as integrações com outros módulos do sistema
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="risks" />
                      <Label htmlFor="risks">Riscos e Oportunidades</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="nonconformities" />
                      <Label htmlFor="nonconformities">Não Conformidades</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="indicators" />
                      <Label htmlFor="indicators">Indicadores</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="documents" />
                      <Label htmlFor="documents">Documentos</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="suppliers" />
                      <Label htmlFor="suppliers">Fornecedores</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="audits" />
                      <Label htmlFor="audits">Auditorias</Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <Label>Requisitos Legais</Label>
                <div className="flex space-x-2">
                  <Input
                    value={legalRequirement}
                    onChange={(e) => setLegalRequirement(e.target.value)}
                    placeholder="Ex: NR-12, Resolução CONAMA 430/2011"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addArrayItem('legal_requirements', legalRequirement);
                        setLegalRequirement('');
                      }
                    }}
                  />
                  <Button 
                    type="button" 
                    size="sm"
                    onClick={() => {
                      addArrayItem('legal_requirements', legalRequirement);
                      setLegalRequirement('');
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(formData.legal_requirements || []).map((req, index) => (
                    <Badge key={index} variant="outline">
                      {req}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-4 w-4 p-0 ml-1"
                        onClick={() => removeArrayItem('legal_requirements', index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Salvando..." : process ? "Atualizar" : "Criar Processo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}