
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Calendar as CalendarIcon, Edit, Plus, Trash } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TrialPeriod {
  id: string;
  name: string;
  days: number;
  description: string;
  isDefault: boolean;
  requiresPaymentInfo: boolean;
  enabled: boolean;
  plansAvailable: string[];
}

export default function TrialPeriods() {
  const [trialPeriods, setTrialPeriods] = useState<TrialPeriod[]>([
    {
      id: "1",
      name: "Trial Padrão",
      days: 14,
      description: "Período de trial padrão para novos clientes",
      isDefault: true,
      requiresPaymentInfo: false,
      enabled: true,
      plansAvailable: ["basic", "standard", "premium"],
    },
    {
      id: "2",
      name: "Trial Estendido",
      days: 30,
      description: "Para clientes indicados",
      isDefault: false,
      requiresPaymentInfo: true,
      enabled: true,
      plansAvailable: ["premium", "enterprise"],
    },
    {
      id: "3",
      name: "Trial Parceiros",
      days: 90,
      description: "Exclusivo para parceiros estratégicos",
      isDefault: false,
      requiresPaymentInfo: false,
      enabled: true,
      plansAvailable: ["premium", "enterprise"],
    },
  ]);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPeriod, setCurrentPeriod] = useState<TrialPeriod | null>(null);

  const handleEditPeriod = (period: TrialPeriod) => {
    setCurrentPeriod({ ...period });
    setIsDialogOpen(true);
  };

  const handleSavePeriod = () => {
    if (!currentPeriod) return;
    
    if (currentPeriod.isDefault) {
      // Make sure there's only one default
      setTrialPeriods(prev => 
        prev.map(p => ({ ...p, isDefault: p.id === currentPeriod.id }))
      );
    }
    
    if (currentPeriod.id) {
      // Update existing period
      setTrialPeriods(prev => 
        prev.map(p => p.id === currentPeriod.id ? currentPeriod : p)
      );
      toast.success(`Período de trial "${currentPeriod.name}" atualizado com sucesso`);
    } else {
      // Create new period
      const newPeriod = {
        ...currentPeriod,
        id: Date.now().toString(),
      };
      setTrialPeriods(prev => [...prev, newPeriod]);
      toast.success(`Período de trial "${currentPeriod.name}" criado com sucesso`);
    }
    
    setIsDialogOpen(false);
    setCurrentPeriod(null);
  };

  const handleDeletePeriod = (id: string) => {
    const periodToDelete = trialPeriods.find(p => p.id === id);
    
    if (periodToDelete?.isDefault) {
      toast.error("Não é possível remover o período de trial padrão");
      return;
    }
    
    setTrialPeriods(prev => prev.filter(p => p.id !== id));
    toast.success("Período de trial removido com sucesso");
  };

  const handleToggleStatus = (id: string) => {
    setTrialPeriods(prev => 
      prev.map(p => {
        if (p.id === id) {
          return { ...p, enabled: !p.enabled };
        }
        return p;
      })
    );
    
    const period = trialPeriods.find(p => p.id === id);
    if (period) {
      toast.success(`Período de trial "${period.name}" ${period.enabled ? 'desativado' : 'ativado'} com sucesso`);
    }
  };

  const handleNewPeriod = () => {
    setCurrentPeriod({
      id: "",
      name: "",
      days: 14,
      description: "",
      isDefault: false,
      requiresPaymentInfo: false,
      enabled: true,
      plansAvailable: [],
    });
    setIsDialogOpen(true);
  };

  const getPlansText = (plans: string[]) => {
    if (plans.length === 0) return "Nenhum";
    if (plans.length === 4) return "Todos";
    return plans.map(plan => plan.charAt(0).toUpperCase() + plan.slice(1)).join(", ");
  };

  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Períodos de Trial</h1>
            <p className="text-muted-foreground">
              Configure os períodos de trial disponíveis para novos clientes
            </p>
          </div>
          <Button onClick={handleNewPeriod}>
            <Plus className="mr-2 h-4 w-4" /> Novo Período
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Períodos de Trial</CardTitle>
            <CardDescription>
              Configure os diferentes períodos de avaliação gratuita
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Dias</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Planos Disponíveis</TableHead>
                    <TableHead>Requer Pagamento</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Padrão</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trialPeriods.map((period) => (
                    <TableRow key={period.id}>
                      <TableCell className="font-medium">{period.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                          {period.days} dias
                        </div>
                      </TableCell>
                      <TableCell>{period.description}</TableCell>
                      <TableCell>{getPlansText(period.plansAvailable)}</TableCell>
                      <TableCell>
                        {period.requiresPaymentInfo ? "Sim" : "Não"}
                      </TableCell>
                      <TableCell>
                        <div
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            period.enabled
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {period.enabled ? "Ativo" : "Inativo"}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {period.isDefault ? (
                          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Padrão
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditPeriod(period)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className={period.enabled ? "text-red-500" : "text-green-500"}
                            onClick={() => handleToggleStatus(period.id)}
                          >
                            <Switch
                              checked={period.enabled}
                              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                            />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500"
                            onClick={() => handleDeletePeriod(period.id)}
                            disabled={period.isDefault}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {currentPeriod?.id ? `Editar Período: ${currentPeriod.name}` : "Novo Período de Trial"}
              </DialogTitle>
              <DialogDescription>
                Configure as informações do período de trial
              </DialogDescription>
            </DialogHeader>
            {currentPeriod && (
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="period-name">Nome</Label>
                    <Input
                      id="period-name"
                      value={currentPeriod.name}
                      onChange={(e) =>
                        setCurrentPeriod({ ...currentPeriod, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="period-days">Dias</Label>
                    <Input
                      id="period-days"
                      type="number"
                      value={currentPeriod.days}
                      onChange={(e) =>
                        setCurrentPeriod({
                          ...currentPeriod,
                          days: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="period-description">Descrição</Label>
                  <Input
                    id="period-description"
                    value={currentPeriod.description}
                    onChange={(e) =>
                      setCurrentPeriod({
                        ...currentPeriod,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="plans-available">Planos Disponíveis</Label>
                  <Select
                    onValueChange={(value) =>
                      setCurrentPeriod({
                        ...currentPeriod,
                        plansAvailable:
                          value === "all"
                            ? ["basic", "standard", "premium", "enterprise"]
                            : value === "none"
                            ? []
                            : value.split(","),
                      })
                    }
                    value={
                      currentPeriod.plansAvailable.length === 4
                        ? "all"
                        : currentPeriod.plansAvailable.length === 0
                        ? "none"
                        : currentPeriod.plansAvailable.join(",")
                    }
                  >
                    <SelectTrigger id="plans-available">
                      <SelectValue placeholder="Selecionar planos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Planos</SelectItem>
                      <SelectItem value="none">Nenhum</SelectItem>
                      <SelectItem value="basic">Basic</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                      <SelectItem value="basic,standard">Basic e Standard</SelectItem>
                      <SelectItem value="premium,enterprise">
                        Premium e Enterprise
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="requires-payment"
                    checked={currentPeriod.requiresPaymentInfo}
                    onCheckedChange={(checked) =>
                      setCurrentPeriod({
                        ...currentPeriod,
                        requiresPaymentInfo: checked,
                      })
                    }
                  />
                  <Label htmlFor="requires-payment">
                    Requer informação de pagamento
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is-default"
                    checked={currentPeriod.isDefault}
                    onCheckedChange={(checked) =>
                      setCurrentPeriod({ ...currentPeriod, isDefault: checked })
                    }
                  />
                  <Label htmlFor="is-default">
                    Definir como período padrão
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="enabled"
                    checked={currentPeriod.enabled}
                    onCheckedChange={(checked) =>
                      setCurrentPeriod({ ...currentPeriod, enabled: checked })
                    }
                  />
                  <Label htmlFor="enabled">
                    Período de trial ativo
                  </Label>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSavePeriod}>Salvar Período</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
