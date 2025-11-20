
import { Card } from "../ui/card";

export const NonConformityChart = () => {
  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6">Tendência de Não Conformidades</h2>
      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
        Sem dados para exibir
      </div>
    </Card>
  );
};
