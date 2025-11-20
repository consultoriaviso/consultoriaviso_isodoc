import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, ArrowDown, MoreHorizontal, Eye, Edit, Play, AlertTriangle, CheckCircle } from "lucide-react";
import { Process, ISOStandard } from "@/types/operational-processes";

interface ProcessMapVisualProps {
  processes: Process[];
  onProcessClick?: (process: Process) => void;
  onExecuteProcess?: (processId: string) => void;
  onEditProcess?: (processId: string) => void;
}

const standardColors = {
  ISO_9001: "bg-blue-100 text-blue-800 border-blue-200",
  ISO_14001: "bg-green-100 text-green-800 border-green-200",
  ISO_45001: "bg-yellow-100 text-yellow-800 border-yellow-200"
};

const statusColors = {
  active: "bg-green-100 text-green-800",
  draft: "bg-gray-100 text-gray-800",
  archived: "bg-red-100 text-red-800"
};

interface ProcessNode {
  id: string;
  title: string;
  code: string;
  category: string;
  status: string;
  standards: ISOStandard[];
  inputs: string[];
  outputs: string[];
  position: { x: number; y: number };
}

export function ProcessMapVisual({ 
  processes, 
  onProcessClick, 
  onExecuteProcess, 
  onEditProcess 
}: ProcessMapVisualProps) {
  const [selectedProcess, setSelectedProcess] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "flow">("grid");

  // Organizar processos por categoria para o layout
  const processesByCategory = processes.reduce((acc, process) => {
    const category = process.category || "Outros";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(process);
    return acc;
  }, {} as Record<string, Process[]>);

  const handleProcessClick = (process: Process) => {
    setSelectedProcess(process.id);
    onProcessClick?.(process);
  };

  const ProcessCard = ({ process }: { process: Process }) => (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        selectedProcess === process.id ? "ring-2 ring-primary" : ""
      }`}
      onClick={() => handleProcessClick(process)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-sm font-medium truncate">
              {process.title}
            </CardTitle>
            <CardDescription className="text-xs">
              {process.code}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                onEditProcess?.(process.id);
              }}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                onExecuteProcess?.(process.id);
              }}
            >
              <Play className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {/* Status */}
          <Badge 
            variant="secondary" 
            className={`text-xs ${statusColors[process.status as keyof typeof statusColors]}`}
          >
            {process.status === 'active' ? 'Ativo' : 
             process.status === 'draft' ? 'Rascunho' : 'Arquivado'}
          </Badge>

          {/* Standards */}
          <div className="flex flex-wrap gap-1">
            {(process.applicable_standards || ['ISO_9001']).map((standard) => (
              <Badge 
                key={standard} 
                variant="outline" 
                className={`text-xs ${standardColors[standard as keyof typeof standardColors]}`}
              >
                {standard.replace('_', ' ')}
              </Badge>
            ))}
          </div>

          {/* Inputs/Outputs indicadores */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>📥 {(process.inputs || []).length}</span>
            <ArrowRight className="h-3 w-3" />
            <span>📤 {(process.outputs || []).length}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (viewMode === "flow") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Mapa de Processos - Fluxo</h3>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              Grade
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => setViewMode("flow")}
            >
              Fluxo
            </Button>
          </div>
        </div>

        <div className="relative bg-muted/20 rounded-lg p-6 min-h-[600px] overflow-auto">
          {/* Fluxo vertical simples */}
          <div className="flex flex-col items-center space-y-6">
            {Object.entries(processesByCategory).map(([category, categoryProcesses], categoryIndex) => (
              <div key={category} className="w-full max-w-4xl">
                <div className="text-center mb-4">
                  <Badge variant="secondary" className="text-sm">
                    {category}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {categoryProcesses.map((process, index) => (
                    <div key={process.id} className="relative">
                      <ProcessCard process={process} />
                      {index < categoryProcesses.length - 1 && (
                        <div className="absolute -right-8 top-1/2 transform -translate-y-1/2 hidden md:block">
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {categoryIndex < Object.keys(processesByCategory).length - 1 && (
                  <div className="flex justify-center mt-6">
                    <ArrowDown className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Mapa de Processos</h3>
        <div className="flex space-x-2">
          <Button
            variant="default"
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            Grade
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode("flow")}
          >
            Fluxo
          </Button>
        </div>
      </div>

      {/* Estatísticas rápidas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-3">
          <div className="text-2xl font-bold text-primary">{processes.length}</div>
          <div className="text-sm text-muted-foreground">Total</div>
        </Card>
        <Card className="p-3">
          <div className="text-2xl font-bold text-green-600">
            {processes.filter(p => p.status === 'active').length}
          </div>
          <div className="text-sm text-muted-foreground">Ativos</div>
        </Card>
        <Card className="p-3">
          <div className="text-2xl font-bold text-blue-600">
            {processes.filter(p => p.applicable_standards?.includes('ISO_9001')).length}
          </div>
          <div className="text-sm text-muted-foreground">ISO 9001</div>
        </Card>
        <Card className="p-3">
          <div className="text-2xl font-bold text-green-600">
            {processes.filter(p => p.applicable_standards?.includes('ISO_14001')).length}
          </div>
          <div className="text-sm text-muted-foreground">ISO 14001</div>
        </Card>
      </div>

      {/* Grade de processos por categoria */}
      <div className="space-y-6">
        {Object.entries(processesByCategory).map(([category, categoryProcesses]) => (
          <div key={category} className="space-y-4">
            <div className="flex items-center space-x-2">
              <h4 className="text-md font-medium">{category}</h4>
              <Badge variant="secondary">{categoryProcesses.length}</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {categoryProcesses.map((process) => (
                <ProcessCard key={process.id} process={process} />
              ))}
            </div>
            <Separator />
          </div>
        ))}
      </div>

      {processes.length === 0 && (
        <Card className="p-8 text-center">
          <div className="text-muted-foreground">
            <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum processo encontrado</p>
            <p className="text-sm">Crie seu primeiro processo para visualizar o mapa</p>
          </div>
        </Card>
      )}
    </div>
  );
}