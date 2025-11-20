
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
import { Copy, Edit, PlusCircle, Search, Tag, Trash, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { DatePicker } from "@/components/ui/date-picker";

interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  validFrom: Date;
  validUntil: Date | null;
  maxUses: number | null;
  usedCount: number;
  description: string;
  active: boolean;
  appliesTo: {
    all: boolean;
    plans: string[];
  };
}

export default function CouponsManagement() {
  const [coupons, setCoupons] = useState<Coupon[]>([
    {
      id: "1",
      code: "WELCOME25",
      discountType: 'percentage',
      discountValue: 25,
      validFrom: new Date(2023, 0, 1),
      validUntil: new Date(2023, 11, 31),
      maxUses: 100,
      usedCount: 45,
      description: "Cupom de boas-vindas",
      active: true,
      appliesTo: {
        all: true,
        plans: [],
      },
    },
    {
      id: "2",
      code: "SUMMER50",
      discountType: 'percentage',
      discountValue: 50,
      validFrom: new Date(2023, 5, 1),
      validUntil: new Date(2023, 7, 31),
      maxUses: 50,
      usedCount: 22,
      description: "Promoção de verão",
      active: false,
      appliesTo: {
        all: false,
        plans: ["premium", "enterprise"],
      },
    },
    {
      id: "3",
      code: "DISCOUNT100",
      discountType: 'fixed',
      discountValue: 100,
      validFrom: new Date(2023, 2, 15),
      validUntil: null,
      maxUses: null,
      usedCount: 17,
      description: "R$100 de desconto",
      active: true,
      appliesTo: {
        all: false,
        plans: ["standard", "premium"],
      },
    },
  ]);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentCoupon, setCurrentCoupon] = useState<Coupon | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Código copiado para a área de transferência");
  };

  const handleEditCoupon = (coupon: Coupon) => {
    setCurrentCoupon({ ...coupon });
    setIsDialogOpen(true);
  };

  const handleSaveCoupon = () => {
    if (!currentCoupon) return;
    
    if (currentCoupon.id) {
      // Update existing coupon
      setCoupons(prev => prev.map(c => c.id === currentCoupon.id ? currentCoupon : c));
      toast.success(`Cupom ${currentCoupon.code} atualizado com sucesso`);
    } else {
      // Create new coupon
      const newCoupon = {
        ...currentCoupon,
        id: Date.now().toString(),
      };
      setCoupons(prev => [...prev, newCoupon]);
      toast.success(`Cupom ${currentCoupon.code} criado com sucesso`);
    }
    
    setIsDialogOpen(false);
    setCurrentCoupon(null);
  };

  const handleDeleteCoupon = (id: string) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
    toast.success("Cupom removido com sucesso");
  };

  const handleNewCoupon = () => {
    setCurrentCoupon({
      id: "",
      code: "",
      discountType: 'percentage',
      discountValue: 0,
      validFrom: new Date(),
      validUntil: null,
      maxUses: null,
      usedCount: 0,
      description: "",
      active: true,
      appliesTo: {
        all: true,
        plans: [],
      },
    });
    setIsDialogOpen(true);
  };

  const filteredCoupons = coupons.filter(coupon =>
    coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coupon.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDiscountValue = (coupon: Coupon) => {
    if (coupon.discountType === 'percentage') {
      return `${coupon.discountValue}%`;
    } else {
      return `R$ ${coupon.discountValue.toFixed(2)}`;
    }
  };

  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Cupons</h1>
            <p className="text-muted-foreground">
              Gerencie cupons de desconto para planos
            </p>
          </div>
          <Button onClick={handleNewCoupon}>
            <Tag className="mr-2 h-4 w-4" /> Novo Cupom
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Cupons</CardTitle>
            <CardDescription>
              Total de {filteredCoupons.length} cupons de desconto
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por código ou descrição..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Desconto</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Validade</TableHead>
                    <TableHead>Usos</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCoupons.length > 0 ? (
                    filteredCoupons.map((coupon) => (
                      <TableRow key={coupon.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <span>{coupon.code}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCopyCode(coupon.code)}
                              className="h-6 w-6"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>{formatDiscountValue(coupon)}</TableCell>
                        <TableCell>{coupon.description}</TableCell>
                        <TableCell>
                          {coupon.validUntil
                            ? `Até ${coupon.validUntil.toLocaleDateString()}`
                            : "Sem validade"}
                        </TableCell>
                        <TableCell>
                          {coupon.usedCount}/{coupon.maxUses || "∞"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={coupon.active ? "default" : "secondary"}>
                            {coupon.active ? "Ativo" : "Inativo"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditCoupon(coupon)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500"
                              onClick={() => handleDeleteCoupon(coupon.id)}
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4 text-muted-foreground">
                        Nenhum cupom encontrado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Coupon Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {currentCoupon?.id ? `Editar Cupom: ${currentCoupon.code}` : "Criar Novo Cupom"}
              </DialogTitle>
              <DialogDescription>
                Configure as informações e aplicabilidade do cupom
              </DialogDescription>
            </DialogHeader>
            {currentCoupon && (
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="coupon-code">Código do Cupom</Label>
                    <Input
                      id="coupon-code"
                      value={currentCoupon.code}
                      onChange={(e) =>
                        setCurrentCoupon({ ...currentCoupon, code: e.target.value.toUpperCase() })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coupon-description">Descrição</Label>
                    <Input
                      id="coupon-description"
                      value={currentCoupon.description}
                      onChange={(e) =>
                        setCurrentCoupon({
                          ...currentCoupon,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="discount-type">Tipo de Desconto</Label>
                    <Select
                      value={currentCoupon.discountType}
                      onValueChange={(value: 'percentage' | 'fixed') =>
                        setCurrentCoupon({
                          ...currentCoupon,
                          discountType: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Porcentagem (%)</SelectItem>
                        <SelectItem value="fixed">Valor Fixo (R$)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="discount-value">
                      {currentCoupon.discountType === 'percentage'
                        ? "Valor do Desconto (%)"
                        : "Valor do Desconto (R$)"}
                    </Label>
                    <Input
                      id="discount-value"
                      type="number"
                      value={currentCoupon.discountValue}
                      onChange={(e) =>
                        setCurrentCoupon({
                          ...currentCoupon,
                          discountValue: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Data de Início</Label>
                    <DatePicker 
                      date={currentCoupon.validFrom} 
                      setDate={(date) => date && 
                        setCurrentCoupon({
                          ...currentCoupon,
                          validFrom: date,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Data de Expiração (opcional)</Label>
                    <div className="flex items-center space-x-2">
                      <DatePicker 
                        date={currentCoupon.validUntil || undefined} 
                        setDate={(date) => 
                          setCurrentCoupon({
                            ...currentCoupon,
                            validUntil: date || null,
                          })
                        }
                      />
                      {currentCoupon.validUntil && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setCurrentCoupon({
                              ...currentCoupon,
                              validUntil: null,
                            })
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="max-uses">
                      Limite de Usos (vazio = ilimitado)
                    </Label>
                    <Input
                      id="max-uses"
                      type="number"
                      value={currentCoupon.maxUses || ""}
                      onChange={(e) =>
                        setCurrentCoupon({
                          ...currentCoupon,
                          maxUses: e.target.value ? parseInt(e.target.value) : null,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="used-count">Usos Atuais</Label>
                    <Input
                      id="used-count"
                      type="number"
                      value={currentCoupon.usedCount}
                      onChange={(e) =>
                        setCurrentCoupon({
                          ...currentCoupon,
                          usedCount: parseInt(e.target.value) || 0,
                        })
                      }
                      disabled={currentCoupon.id ? false : true}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="active"
                    checked={currentCoupon.active}
                    onCheckedChange={(checked) =>
                      setCurrentCoupon({ ...currentCoupon, active: checked })
                    }
                  />
                  <Label htmlFor="active">Cupom Ativo</Label>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-4">Aplicabilidade</h4>
                  <div className="flex items-center space-x-2 mb-4">
                    <Switch
                      id="applies-all"
                      checked={currentCoupon.appliesTo.all}
                      onCheckedChange={(checked) =>
                        setCurrentCoupon({
                          ...currentCoupon,
                          appliesTo: {
                            ...currentCoupon.appliesTo,
                            all: checked,
                          },
                        })
                      }
                    />
                    <Label htmlFor="applies-all">
                      Aplicar a todos os planos
                    </Label>
                  </div>

                  {!currentCoupon.appliesTo.all && (
                    <div className="space-y-2">
                      <Label>Planos Aplicáveis</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {["basic", "standard", "premium", "enterprise"].map((plan) => {
                          const isSelected = currentCoupon.appliesTo.plans.includes(plan);
                          return (
                            <Badge 
                              key={plan}
                              variant={isSelected ? "default" : "outline"}
                              className="cursor-pointer"
                              onClick={() => {
                                const updatedPlans = isSelected
                                  ? currentCoupon.appliesTo.plans.filter(p => p !== plan)
                                  : [...currentCoupon.appliesTo.plans, plan];
                                
                                setCurrentCoupon({
                                  ...currentCoupon,
                                  appliesTo: {
                                    ...currentCoupon.appliesTo,
                                    plans: updatedPlans,
                                  },
                                });
                              }}
                            >
                              {plan.charAt(0).toUpperCase() + plan.slice(1)}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSaveCoupon}>Salvar Cupom</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
