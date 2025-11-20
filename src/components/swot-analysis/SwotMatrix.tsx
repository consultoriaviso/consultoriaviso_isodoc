import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SwotFactor } from "@/types/swot-analysis";
import { Plus, Edit, Trash, AlertTriangle, Star, ArrowUp, ArrowDown } from "lucide-react";

interface SwotMatrixProps {
  strengths: SwotFactor[];
  weaknesses: SwotFactor[];
  opportunities: SwotFactor[];
  threats: SwotFactor[];
  onAddFactor: (type: 'strength' | 'weakness' | 'opportunity' | 'threat') => void;
  onEditFactor: (factor: SwotFactor) => void;
  onDeleteFactor: (factor: SwotFactor) => void;
  readOnly?: boolean;
}

export function SwotMatrix({
  strengths,
  weaknesses,
  opportunities,
  threats,
  onAddFactor,
  onEditFactor,
  onDeleteFactor,
  readOnly = false
}: SwotMatrixProps) {
  const renderFactorList = (factors: SwotFactor[], type: 'strength' | 'weakness' | 'opportunity' | 'threat') => {
    return (
      <div className="space-y-2">
        {factors.map((factor) => (
          <div
            key={factor.id}
            className="p-3 bg-card border rounded-md relative group break-words"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1 pr-8 break-words">
                <p className="font-medium break-words">{factor.description}</p>
                {factor.aiSummary && (
                  <p className="text-sm text-muted-foreground mt-1 bg-blue-50 p-1 rounded break-words">
                    {factor.aiSummary}
                  </p>
                )}
                {factor.actionPlan && (
                  <p className="text-xs text-muted-foreground mt-1 border-t pt-1 break-words">
                    <span className="font-medium">Plano de Ação:</span> {factor.actionPlan}
                  </p>
                )}
              </div>
              {!readOnly && (
                <div className="flex space-x-1 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    onClick={() => onEditFactor(factor)}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 text-destructive"
                    onClick={() => onDeleteFactor(factor)}
                  >
                    <Trash className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 mt-1">
              <div className="flex items-center">
                {factor.priority === 'high' ? (
                  <ArrowUp className="h-3 w-3 text-red-500" />
                ) : factor.priority === 'medium' ? (
                  <Star className="h-3 w-3 text-amber-500" />
                ) : (
                  <ArrowDown className="h-3 w-3 text-green-500" />
                )}
                <span className="text-xs ml-1">
                  {factor.priority === 'high'
                    ? 'Alta'
                    : factor.priority === 'medium'
                    ? 'Média'
                    : 'Baixa'}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs">
                {factor.status === 'active'
                  ? 'Ativo'
                  : factor.status === 'resolved'
                  ? 'Resolvido'
                  : 'Arquivado'}
              </span>
            </div>
          </div>
        ))}
        {!readOnly && (
          <Button
            variant="outline"
            size="sm"
            className="w-full border-dashed"
            onClick={() => onAddFactor(type)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Adicionar
          </Button>
        )}
      </div>
    );
  };

  // Tornar grid de 1 coluna em mobile/tablet e 2 em desktop+
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader className="bg-green-50 pb-2">
          <CardTitle className="text-lg flex items-center">
            <Star className="h-5 w-5 mr-2 text-green-600" />
            Forças (S)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {renderFactorList(strengths, 'strength')}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="bg-red-50 pb-2">
          <CardTitle className="text-lg flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-red-600" />
            Fraquezas (W)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {renderFactorList(weaknesses, 'weakness')}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="bg-blue-50 pb-2">
          <CardTitle className="text-lg flex items-center">
            <ArrowUp className="h-5 w-5 mr-2 text-blue-600" />
            Oportunidades (O)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {renderFactorList(opportunities, 'opportunity')}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="bg-amber-50 pb-2">
          <CardTitle className="text-lg flex items-center">
            <ArrowDown className="h-5 w-5 mr-2 text-amber-600" />
            Ameaças (T)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {renderFactorList(threats, 'threat')}
        </CardContent>
      </Card>
    </div>
  );
}
