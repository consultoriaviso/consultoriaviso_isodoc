
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Users, Check } from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: string;
  usedUsers: number;
  userLimit: number;
}

export function UpgradeModal({ 
  isOpen, 
  onOpenChange, 
  currentPlan, 
  usedUsers, 
  userLimit 
}: UpgradeModalProps) {
  const recommendedPlans = [
    {
      name: "Premium",
      userLimit: 30,
      price: 399,
      features: ["Até 30 usuários", "Gestão de riscos", "Auditorias", "Calibração"]
    },
    {
      name: "Enterprise",
      userLimit: null,
      price: 999,
      features: ["Usuários ilimitados", "Todos os recursos", "Suporte prioritário", "Personalização"]
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            <span>Upgrade Necessário</span>
          </DialogTitle>
          <DialogDescription>
            Você atingiu o limite de {userLimit} usuários do plano {currentPlan}. 
            Escolha um plano superior para continuar adicionando usuários.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-blue-50 p-4 rounded-md">
            <div className="flex items-center space-x-2 text-blue-800">
              <Users className="h-4 w-4" />
              <span className="font-medium">Uso Atual</span>
            </div>
            <p className="text-blue-700 text-sm mt-1">
              {usedUsers} de {userLimit} usuários utilizados ({Math.round((usedUsers / userLimit) * 100)}%)
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {recommendedPlans.map((plan) => (
              <div key={plan.name} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{plan.name}</h3>
                  {plan.name === "Enterprise" && (
                    <Badge variant="default">Recomendado</Badge>
                  )}
                </div>
                
                <div className="text-2xl font-bold">
                  R$ {plan.price.toFixed(2)}
                  <span className="text-sm font-normal text-muted-foreground">/mês</span>
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {plan.userLimit ? `Até ${plan.userLimit} usuários` : "Usuários ilimitados"}
                </div>
                
                <ul className="space-y-1">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-2 text-sm">
                      <Check className="h-3 w-3 text-green-500" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button className="w-full" variant={plan.name === "Enterprise" ? "default" : "outline"}>
                  Escolher {plan.name}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
