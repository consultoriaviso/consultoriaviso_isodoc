
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Users, Crown } from "lucide-react";
import { useUserPlanLimits } from "@/hooks/useUserPlanLimits";

export function UserLimitIndicator() {
  const { limits, isLoading } = useUserPlanLimits();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-2 bg-gray-200 rounded w-full"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isUnlimited = limits.userLimit === null;

  return (
    <Card className={limits.isNearLimit ? "border-yellow-500" : ""}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <CardTitle className="text-lg">Usuários do Plano</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline">{limits.planName}</Badge>
            {limits.isNearLimit && (
              <Badge variant="destructive" className="flex items-center space-x-1">
                <AlertTriangle className="h-3 w-3" />
                <span>Limite próximo</span>
              </Badge>
            )}
          </div>
        </div>
        <CardDescription>
          {isUnlimited ? (
            <span className="flex items-center space-x-1">
              <Crown className="h-4 w-4 text-yellow-500" />
              <span>Usuários ilimitados no seu plano</span>
            </span>
          ) : (
            `Você está usando ${limits.usedUsers} de ${limits.userLimit} usuários disponíveis`
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isUnlimited && (
          <>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uso atual</span>
                <span>{Math.round(limits.limitPercentage)}%</span>
              </div>
              <Progress 
                value={limits.limitPercentage} 
                className={limits.isNearLimit ? "bg-yellow-100" : ""}
              />
            </div>
            
            {!limits.canCreateUser && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <div className="flex items-center space-x-2 text-red-800 text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Limite de usuários atingido</span>
                </div>
                <p className="text-red-700 text-xs mt-1">
                  Faça upgrade do seu plano para adicionar mais usuários
                </p>
                <Button size="sm" className="mt-2 bg-red-600 hover:bg-red-700">
                  Fazer Upgrade
                </Button>
              </div>
            )}
            
            {limits.isNearLimit && limits.canCreateUser && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="flex items-center space-x-2 text-yellow-800 text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Próximo do limite</span>
                </div>
                <p className="text-yellow-700 text-xs mt-1">
                  Considere fazer upgrade para evitar interrupções
                </p>
                <Button size="sm" variant="outline" className="mt-2">
                  Ver Planos
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
