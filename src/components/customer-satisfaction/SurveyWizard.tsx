
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash, ArrowLeft, ArrowRight, Send } from "lucide-react";
import { toast } from "sonner";

interface SurveyWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const mockClients = [
  { id: "1", name: "ABC Tecnologia", responsibleName: "João Silva" },
  { id: "2", name: "XYZ Comércio", responsibleName: "Maria Santos" },
  { id: "3", name: "Indústrias Global", responsibleName: "Pedro Almeida" },
  { id: "4", name: "Serviços Rápidos", responsibleName: "Ana Oliveira" }
];

export function SurveyWizard({ open, onOpenChange }: SurveyWizardProps) {
  const [currentStep, setCurrentStep] = useState("step1");
  const [title, setTitle] = useState("");
  const [items, setItems] = useState([
    { id: "1", question: "Como você avalia nosso atendimento?", weight: 3 },
    { id: "2", question: "Como você avalia a qualidade dos nossos produtos/serviços?", weight: 5 },
    { id: "3", question: "Como você avalia o prazo de entrega?", weight: 2 },
    { id: "4", question: "Como você avalia a relação custo-benefício?", weight: 4 }
  ]);
  const [newItem, setNewItem] = useState({ question: "", weight: 1 });
  const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [emailConfig, setEmailConfig] = useState({
    host: "smtp.example.com",
    port: 587,
    user: "username",
    password: "password"
  });

  const handleAddItem = () => {
    if (!newItem.question.trim()) {
      toast.error("A pergunta não pode estar vazia");
      return;
    }

    setItems([...items, { ...newItem, id: Date.now().toString() }]);
    setNewItem({ question: "", weight: 1 });
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleClientToggle = (clientId: string) => {
    setSelectedClients(prev => 
      prev.includes(clientId)
        ? prev.filter(id => id !== clientId)
        : [...prev, clientId]
    );
  };

  const handleEmailConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEmailConfig(prev => ({ ...prev, [name]: name === 'port' ? parseInt(value) || 0 : value }));
  };

  const handleNext = () => {
    if (currentStep === "step1") {
      if (items.length === 0) {
        toast.error("Adicione pelo menos um item à pesquisa");
        return;
      }
      if (!title.trim()) {
        toast.error("O título da pesquisa é obrigatório");
        return;
      }
      setCurrentStep("step2");
    } else if (currentStep === "step2") {
      if (selectedClients.length === 0) {
        toast.error("Selecione pelo menos um cliente");
        return;
      }
      setCurrentStep("step3");
    } else if (currentStep === "step3") {
      if (!emailConfig.host || !emailConfig.user || !emailConfig.password) {
        toast.error("Preencha todos os campos de configuração de e-mail");
        return;
      }
      setCurrentStep("step4");
    }
  };

  const handlePrev = () => {
    if (currentStep === "step2") setCurrentStep("step1");
    else if (currentStep === "step3") setCurrentStep("step2");
    else if (currentStep === "step4") setCurrentStep("step3");
  };

  const handleSend = () => {
    // In a real app, we would call the API to send the survey
    toast.success("Pesquisa enviada com sucesso");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Nova Pesquisa de Satisfação</DialogTitle>
          <DialogDescription>
            Configure e envie uma nova pesquisa de satisfação para seus clientes.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={currentStep} onValueChange={setCurrentStep} className="mt-4">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="step1">Perguntas</TabsTrigger>
            <TabsTrigger value="step2">Clientes</TabsTrigger>
            <TabsTrigger value="step3">E-mail</TabsTrigger>
            <TabsTrigger value="step4">Revisão</TabsTrigger>
          </TabsList>

          <TabsContent value="step1" className="space-y-4 py-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Título da Pesquisa</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Pesquisa de Satisfação Trimestral"
                />
              </div>

              <div className="border rounded-md p-4">
                <Label className="mb-2 block">Itens da Pesquisa</Label>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pergunta</TableHead>
                      <TableHead className="w-24">Peso</TableHead>
                      <TableHead className="w-16"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.question}</TableCell>
                        <TableCell>{item.weight}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell>
                        <Input
                          placeholder="Nova pergunta"
                          value={newItem.question}
                          onChange={(e) => setNewItem({ ...newItem, question: e.target.value })}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          max="10"
                          value={newItem.weight}
                          onChange={(e) => setNewItem({ ...newItem, weight: parseInt(e.target.value) || 1 })}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={handleAddItem}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="step2" className="py-4">
            <div className="border rounded-md p-4">
              <Label className="mb-2 block">Selecione os Clientes</Label>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Responsável</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockClients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedClients.includes(client.id)}
                          onCheckedChange={() => handleClientToggle(client.id)}
                        />
                      </TableCell>
                      <TableCell>{client.name}</TableCell>
                      <TableCell>{client.responsibleName}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="step3" className="py-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="host">Servidor SMTP</Label>
                <Input
                  id="host"
                  name="host"
                  value={emailConfig.host}
                  onChange={handleEmailConfigChange}
                  placeholder="smtp.example.com"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="port">Porta</Label>
                <Input
                  id="port"
                  name="port"
                  type="number"
                  value={emailConfig.port}
                  onChange={handleEmailConfigChange}
                  placeholder="587"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="user">Usuário SMTP</Label>
                <Input
                  id="user"
                  name="user"
                  value={emailConfig.user}
                  onChange={handleEmailConfigChange}
                  placeholder="username"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Senha SMTP</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={emailConfig.password}
                  onChange={handleEmailConfigChange}
                  placeholder="password"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="step4" className="py-4">
            <div className="space-y-4">
              <div className="border rounded-md p-4">
                <h3 className="text-lg font-medium">Resumo da Pesquisa</h3>
                <div className="mt-4 space-y-2">
                  <p><span className="font-medium">Título:</span> {title}</p>
                  <p><span className="font-medium">Total de Perguntas:</span> {items.length}</p>
                  <p><span className="font-medium">Clientes Selecionados:</span> {selectedClients.length}</p>
                  <p><span className="font-medium">Servidor de E-mail:</span> {emailConfig.host}</p>
                </div>
              </div>
              <div className="text-muted-foreground">
                Ao enviar esta pesquisa, um e-mail será enviado para cada cliente selecionado com um link para responder a pesquisa.
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="flex justify-between">
          {currentStep !== "step1" && (
            <Button type="button" variant="outline" onClick={handlePrev}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          )}
          {currentStep !== "step4" ? (
            <Button type="button" onClick={handleNext}>
              Avançar
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" onClick={handleSend}>
              <Send className="mr-2 h-4 w-4" />
              Enviar Pesquisa
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
