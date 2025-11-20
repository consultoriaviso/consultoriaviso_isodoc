import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Plus, Edit, CheckCircle } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Switch } from '../../components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { supabase } from '../../integrations/supabase/client';

interface Feature {
  id: string;
  name: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  userLimit: number;
  description: string;
  recommended: boolean;
  active: boolean;
  features: Feature[];
}

export function PlansManagement() {
  const { toast } = useToast();
  
  const [plans, setPlans] = useState<Plan[]>([]);

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleNewPlan = () => {
    const newPlan: Plan = {
      id: "",
      name: "",
      price: 0,
      billingCycle: 'monthly',
      userLimit: 10,
      description: "",
      recommended: false,
      active: true,
      features: [
        { id: "1", name: "Gestão de Documentos", included: false },
        { id: "2", name: "Não Conformidades e Incidentes", included: false },
        { id: "3", name: "Gestão de Riscos e Oportunidades", included: false },
        { id: "4", name: "Auditorias Integradas", included: false },
        { id: "5", name: "Calibração de Equipamentos", included: false },
        { id: "6", name: "Gestão de Competências e Treinamentos", included: false },
        { id: "7", name: "Indicadores e KPIs", included: false },
        { id: "8", name: "Análise Crítica pela Direção", included: false },
        { id: "9", name: "Gestão de Manutenção", included: false },
        { id: "10", name: "Processos Operacionais", included: false },
        { id: "11", name: "Gestão de Fornecedores", included: false },
        { id: "12", name: "Satisfação e Clima Organizacional", included: false },
        { id: "13", name: "Contexto Organizacional", included: false },
        { id: "14", name: "Partes Interessadas (Stakeholders)", included: false },
        { id: "15", name: "Gestão de Mudanças", included: false },
        { id: "16", name: "Gerenciamento de Usuários", included: false }
      ]
    };
    setSelectedPlan(newPlan);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEditPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  // Removido uso de localStorage: UI reflete sempre o banco

  // Carregar planos do banco de dados ao inicializar
  useEffect(() => {
    const loadPlansFromDatabase = async () => {
      try {
        const { data: dbPlans, error } = await supabase
          .from('subscription_plans')
          .select('*')
          .order('usuarios_inclusos');
        
        if (error) {
          console.error('Erro ao carregar planos:', error);
          return;
        }
        
        if (dbPlans && dbPlans.length > 0) {
          // Converter planos do banco para o formato local
          const convertedPlans: Plan[] = dbPlans.map(dbPlan => ({
            id: dbPlan.id,
            name: dbPlan.nome,
            price: dbPlan.preco_mensal || 0,
            billingCycle: 'monthly' as const,
            userLimit: dbPlan.usuarios_inclusos,
            description: dbPlan.descricao || '',
            recommended: false,
            active: dbPlan.ativo || false,
            features: [
              { id: "1", name: "Gestão de Documentos", included: false },
              { id: "2", name: "Não Conformidades e Incidentes", included: false },
              { id: "3", name: "Gestão de Riscos e Oportunidades", included: false },
              { id: "4", name: "Auditorias Integradas", included: false },
              { id: "5", name: "Calibração de Equipamentos", included: false },
              { id: "6", name: "Gestão de Competências e Treinamentos", included: false },
              { id: "7", name: "Indicadores e KPIs", included: false },
              { id: "8", name: "Análise Crítica pela Direção", included: false },
              { id: "9", name: "Gestão de Manutenção", included: false },
              { id: "10", name: "Processos Operacionais", included: false },
              { id: "11", name: "Gestão de Fornecedores", included: false },
              { id: "12", name: "Satisfação e Clima Organizacional", included: false },
              { id: "13", name: "Contexto Organizacional", included: false },
              { id: "14", name: "Partes Interessadas (Stakeholders)", included: false },
              { id: "15", name: "Gestão de Mudanças", included: false },
              { id: "16", name: "Gerenciamento de Usuários", included: false }
            ]
          }));
          
          setPlans(convertedPlans);
          return;
        }

        // Sem planos no banco: criar plano "Teste" padrão
        const { data: created, error: insertErr } = await supabase
          .from('subscription_plans')
          .insert({
            nome: 'Teste',
            usuarios_inclusos: 5,
            preco_mensal: 0.00,
            descricao: 'Plano de teste com preço zero',
            ativo: true,
          })
          .select('*')
          .single();
        if (insertErr) {
          console.error('Erro ao criar plano Teste:', insertErr);
        } else if (created) {
          setPlans([{
            id: created.id,
            name: created.nome,
            price: created.preco_mensal || 0,
            billingCycle: 'monthly',
            userLimit: created.usuarios_inclusos,
            description: created.descricao || '',
            recommended: false,
            active: created.ativo || false,
            features: [
              { id: "1", name: "Gestão de Documentos", included: false },
              { id: "2", name: "Não Conformidades e Incidentes", included: false },
              { id: "3", name: "Gestão de Riscos e Oportunidades", included: false },
              { id: "4", name: "Auditorias Integradas", included: false },
              { id: "5", name: "Calibração de Equipamentos", included: false },
              { id: "6", name: "Gestão de Competências e Treinamentos", included: false },
              { id: "7", name: "Indicadores e KPIs", included: false },
              { id: "8", name: "Análise Crítica pela Direção", included: false },
              { id: "9", name: "Gestão de Manutenção", included: false },
              { id: "10", name: "Processos Operacionais", included: false },
              { id: "11", name: "Gestão de Fornecedores", included: false },
              { id: "12", name: "Satisfação e Clima Organizacional", included: false },
              { id: "13", name: "Contexto Organizacional", included: false },
              { id: "14", name: "Partes Interessadas (Stakeholders)", included: false },
              { id: "15", name: "Gestão de Mudanças", included: false },
              { id: "16", name: "Gerenciamento de Usuários", included: false }
            ]
          }]);
        }
      } catch (error) {
        console.error('Erro ao carregar planos do banco:', error);
      }
    };
    
    loadPlansFromDatabase();
  }, []);

  // Atualizar a função syncWithDatabase para ser mais robusta
  const syncWithDatabase = async (plan: Plan) => {
    try {
      const planData = {
        nome: plan.name,
        usuarios_inclusos: plan.userLimit,
        preco_mensal: plan.price,
        descricao: plan.description,
        ativo: plan.active
      };

      if (plan.id) {
        const { error } = await supabase
          .from('subscription_plans')
          .update(planData)
          .eq('id', plan.id);
        if (error) throw error;
      } else {
        const { data: inserted, error } = await supabase
          .from('subscription_plans')
          .insert(planData)
          .select('*')
          .single();
        if (error) throw error;
        plan.id = inserted.id;
      }
      
      console.log('Plano sincronizado com sucesso:', plan.name);
    } catch (error) {
      console.error('Erro ao sincronizar com banco:', error);
      toast({
        title: "Erro",
        description: "Erro ao sincronizar plano com o banco de dados",
        variant: "destructive",
      });
    }
  };

  const handleSavePlan = async () => {
    if (!selectedPlan) {
      console.log('Erro: selectedPlan é null');
      return;
    }

    // Validação dos campos obrigatórios
    if (!selectedPlan.name.trim()) {
      toast({
        title: "Erro",
        description: "Nome do plano é obrigatório!",
        variant: "destructive"
      });
      return;
    }

    // Permitir preço zero para plano de teste

    try {
      // Sempre sincronizar com o banco de dados PRIMEIRO
      await syncWithDatabase(selectedPlan);
      
      if (isEditing) {
        const updatedPlans = plans.map(plan => 
          plan.id === selectedPlan.id ? selectedPlan : plan
        );
        setPlans(updatedPlans);
        toast({
          title: "Sucesso",
          description: "Plano atualizado com sucesso!"
        });
      } else {
        const updatedPlans = [...plans, selectedPlan];
        setPlans(updatedPlans);
        toast({
          title: "Sucesso",
          description: "Plano criado com sucesso!"
        });
      }
      
      setIsDialogOpen(false);
      setSelectedPlan(null);
    } catch (error) {
      console.error('Erro ao salvar plano:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar o plano. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleTogglePlanStatus = async (planId: string) => {
    const updatedPlans = plans.map(plan => {
      if (plan.id === planId) {
        const updatedPlan = { ...plan, active: !plan.active };
        // Sincronizar com banco de dados
        syncWithDatabase(updatedPlan);
        return updatedPlan;
      }
      return plan;
    });
    setPlans(updatedPlans);
    toast({
      title: "Sucesso",
      description: "Status do plano atualizado com sucesso!"
    });
  };

  const handleFeatureToggle = (featureId: string) => {
    if (!selectedPlan) return;
    
    setSelectedPlan({
      ...selectedPlan,
      features: selectedPlan.features.map(feature =>
        feature.id === featureId 
          ? { ...feature, included: !feature.included }
          : feature
      )
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Gerenciamento de Planos</h1>
          <Button onClick={handleNewPlan}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Plano
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} className={`relative ${plan.recommended ? 'ring-2 ring-blue-500' : ''}`}>
              {plan.recommended && (
                <Badge className="absolute -top-2 left-4 bg-blue-500">
                  Recomendado
                </Badge>
              )}
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {plan.name}
                      {plan.active ? (
                        <Badge className="bg-green-500">Ativo</Badge>
                      ) : (
                        <Badge variant="secondary">Inativo</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      {plan.userLimit} usuários inclusos
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditPlan(plan)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold">
                    R$ {plan.price.toFixed(2)}
                    <span className="text-sm font-normal text-muted-foreground">/mês</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {plan.description}
                  </p>
                  <div className="pt-4">
                    <Button
                      variant={plan.active ? "destructive" : "default"}
                      size="sm"
                      onClick={() => handleTogglePlanStatus(plan.id)}
                      className="w-full"
                    >
                      {plan.active ? 'Desativar' : 'Ativar'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Dialog para criar/editar plano */}
        <Dialog 
          open={isDialogOpen} 
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setSelectedPlan(null);
              setIsEditing(false);
            }
          }}
        >
          <DialogContent forceMount key={selectedPlan?.id || 'new'} className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {isEditing ? 'Editar Plano' : 'Novo Plano'}
              </DialogTitle>
              <DialogDescription>
                {isEditing ? 'Edite as informações do plano' : 'Crie um novo plano de assinatura'}
              </DialogDescription>
            </DialogHeader>
            
            {selectedPlan && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome do Plano</Label>
                    <Input
                      id="name"
                      value={selectedPlan.name}
                      onChange={(e) => setSelectedPlan({
                        ...selectedPlan,
                        name: e.target.value
                      })}
                      placeholder="Ex: Básico, Profissional..."
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="price">Preço (R$)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={selectedPlan.price}
                      onChange={(e) => setSelectedPlan({
                        ...selectedPlan,
                        price: Number(e.target.value)
                      })}
                      placeholder="99"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="billingCycle">Ciclo de Faturamento</Label>
                    <Select
                      value={selectedPlan.billingCycle}
                      onValueChange={(value: 'monthly' | 'yearly') => 
                        setSelectedPlan({
                          ...selectedPlan,
                          billingCycle: value
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Mensal</SelectItem>
                        <SelectItem value="yearly">Anual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="userLimit">Limite de Usuários</Label>
                    <Input
                      id="userLimit"
                      type="number"
                      value={selectedPlan.userLimit}
                      onChange={(e) => setSelectedPlan({
                        ...selectedPlan,
                        userLimit: Number(e.target.value)
                      })}
                      placeholder="10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={selectedPlan.description}
                    onChange={(e) => setSelectedPlan({
                      ...selectedPlan,
                      description: e.target.value
                    })}
                    placeholder="Descrição do plano..."
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="recommended"
                    checked={selectedPlan.recommended}
                    onCheckedChange={(checked) => setSelectedPlan({
                      ...selectedPlan,
                      recommended: checked
                    })}
                  />
                  <Label htmlFor="recommended">Plano recomendado</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="active"
                    checked={selectedPlan.active}
                    onCheckedChange={(checked) => setSelectedPlan({
                      ...selectedPlan,
                      active: checked
                    })}
                  />
                  <Label htmlFor="active">Plano ativo</Label>
                </div>

                <div className="space-y-3">
                  <Label>Funcionalidades Incluídas</Label>
                  <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                    {selectedPlan.features.map((feature) => (
                      <div key={feature.id} className="flex items-center space-x-2">
                        <Switch
                          id={feature.id}
                          checked={feature.included}
                          onCheckedChange={() => handleFeatureToggle(feature.id)}
                        />
                        <Label htmlFor={feature.id} className="text-sm">
                          {feature.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSavePlan}>
                {isEditing ? 'Atualizar' : 'Criar'} Plano
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}

export default PlansManagement;
