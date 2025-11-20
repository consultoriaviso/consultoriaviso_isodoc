
import { Card } from "../ui/card";
import { Button } from "../ui/button";

export const DocumentsList = () => {
  return (
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Documentos Recentes</h2>
        <Button variant="outline" size="sm">Ver Todos</Button>
      </div>
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        Nenhum documento recente
      </div>
    </Card>
  );
};
