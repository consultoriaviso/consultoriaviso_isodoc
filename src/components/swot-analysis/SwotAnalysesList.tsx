import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SwotAnalysis } from "@/types/swot-analysis";
import { Eye, Edit, Trash, FileText, Calendar, Users, Star, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react";
import { SwotAnalysisDialog } from "./SwotAnalysisDialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { SwotMatrix } from "./SwotMatrix";

interface SwotAnalysesListProps {
  analyses: SwotAnalysis[];
  onEdit: (analysis: SwotAnalysis) => void;
  onDelete: (analysisId: string) => void;
}

export function SwotAnalysesList({ analyses, onEdit, onDelete }: SwotAnalysesListProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [editingAnalysis, setEditingAnalysis] = useState<SwotAnalysis | null>(null);
  const [viewingAnalysis, setViewingAnalysis] = useState<SwotAnalysis | null>(null);
  const [deleteConfirmAnalysis, setDeleteConfirmAnalysis] = useState<SwotAnalysis | null>(null);

  const filteredAnalyses = activeTab === "all" 
    ? analyses 
    : analyses.filter(a => a.status === activeTab);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  const handleSaveEdit = (updatedAnalysis: Partial<SwotAnalysis>) => {
    if (editingAnalysis) {
      onEdit({
        ...editingAnalysis,
        ...updatedAnalysis,
        updatedAt: new Date().toISOString()
      });
    }
    setEditingAnalysis(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'inProgress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return 'Rascunho';
      case 'inProgress': return 'Em Progresso';
      case 'completed': return 'Concluída';
      default: return 'Desconhecido';
    }
  };

  const getFactorCountSummary = (analysis: SwotAnalysis) => {
    return [
      { count: analysis.strengths.length, icon: Star, color: 'text-green-500' },
      { count: analysis.weaknesses.length, icon: AlertTriangle, color: 'text-red-500' },
      { count: analysis.opportunities.length, icon: ArrowUp, color: 'text-blue-500' },
      { count: analysis.threats.length, icon: ArrowDown, color: 'text-amber-500' },
    ];
  };

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="inProgress">Em Progresso</TabsTrigger>
          <TabsTrigger value="completed">Concluídas</TabsTrigger>
        </TabsList>
        
        <TabsContent value={activeTab} className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAnalyses.map((analysis) => (
              <Card key={analysis.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{analysis.title}</CardTitle>
                      {analysis.department && (
                        <CardDescription>{analysis.department}</CardDescription>
                      )}
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(analysis.status)}`}>
                      {getStatusLabel(analysis.status)}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pb-2">
                  <div className="flex items-center mb-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>Criado em: {formatDate(analysis.createdAt)}</span>
                  </div>
                  
                  <p className="text-sm line-clamp-2 mb-3">{analysis.scope}</p>
                  
                  <div className="flex space-x-3 mt-2">
                    {getFactorCountSummary(analysis).map((item, index) => (
                      <div key={index} className="flex items-center">
                        <item.icon className={`h-4 w-4 mr-1 ${item.color}`} />
                        <span className="text-sm">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
                
                <CardFooter className="pt-2 flex justify-end space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setViewingAnalysis(analysis)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Visualizar
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setEditingAnalysis(analysis)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-destructive"
                    onClick={() => setDeleteConfirmAnalysis(analysis)}
                  >
                    <Trash className="h-4 w-4 mr-1" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          
          {filteredAnalyses.length === 0 && (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto text-gray-300 mb-2" />
              <h3 className="text-lg font-medium">Nenhuma análise SWOT encontrada</h3>
              <p className="text-sm text-gray-500">
                Crie uma nova análise SWOT usando o botão acima.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
      
      {editingAnalysis && (
        <SwotAnalysisDialog
          open={!!editingAnalysis}
          onOpenChange={(open) => !open && setEditingAnalysis(null)}
          analysis={editingAnalysis}
          onSave={handleSaveEdit}
        />
      )}
      
      {viewingAnalysis && (
        <Dialog 
          open={!!viewingAnalysis} 
          onOpenChange={(open) => !open && setViewingAnalysis(null)}
        >
          <DialogContent 
            className="sm:max-w-[900px] max-w-full p-0" // remover padding, vamos controlar dentro
            style={{ padding: 0 }} // garantir zero padding global
          >
            <div className="flex flex-col max-h-[90vh] w-full overflow-y-auto px-4 sm:px-8 py-4 gap-4">
              <DialogHeader>
                <DialogTitle>{viewingAnalysis.title}</DialogTitle>
                <DialogDescription>
                  {viewingAnalysis.department && `Departamento: ${viewingAnalysis.department}`}
                  {!viewingAnalysis.department && 'Visualização da análise SWOT'}
                </DialogDescription>
              </DialogHeader>
              
              <div>
                <h4 className="text-sm font-medium mb-1">Escopo:</h4>
                <p className="text-sm break-words">{viewingAnalysis.scope}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-3">Matriz SWOT:</h4>
                <SwotMatrix
                  strengths={viewingAnalysis.strengths}
                  weaknesses={viewingAnalysis.weaknesses}
                  opportunities={viewingAnalysis.opportunities}
                  threats={viewingAnalysis.threats}
                  onAddFactor={() => {}}
                  onEditFactor={() => {}}
                  onDeleteFactor={() => {}}
                  readOnly
                />
              </div>
              
              {viewingAnalysis.conclusion && (
                <div>
                  <h4 className="text-sm font-medium mb-1">Conclusão:</h4>
                  <p className="text-sm break-words">{viewingAnalysis.conclusion}</p>
                </div>
              )}
              
              <div className="flex flex-wrap items-center text-sm text-gray-500 mt-4 gap-x-3 gap-y-1">
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  Criado em: {formatDate(viewingAnalysis.createdAt)}
                </span>
                <span className="hidden sm:block">•</span>
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  Atualizado em: {formatDate(viewingAnalysis.updatedAt)}
                </span>
              </div>
              {/* Footer colado embaixo em mobile */}
              <div className="flex gap-2 justify-end w-full pt-2 sticky bottom-0 bg-background z-10">
                <Button 
                  variant="outline" 
                  onClick={() => setViewingAnalysis(null)}
                >
                  Fechar
                </Button>
                <Button 
                  onClick={() => {
                    setViewingAnalysis(null);
                    setEditingAnalysis(viewingAnalysis);
                  }}
                >
                  Editar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
      
      {deleteConfirmAnalysis && (
        <Dialog 
          open={!!deleteConfirmAnalysis} 
          onOpenChange={(open) => !open && setDeleteConfirmAnalysis(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmar exclusão</DialogTitle>
              <DialogDescription>
                Tem certeza que deseja excluir a análise SWOT "{deleteConfirmAnalysis.title}"?
                Esta ação não pode ser desfeita.
              </DialogDescription>
            </DialogHeader>
            
            <DialogFooter className="mt-4">
              <Button 
                variant="outline" 
                onClick={() => setDeleteConfirmAnalysis(null)}
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => {
                  onDelete(deleteConfirmAnalysis.id);
                  setDeleteConfirmAnalysis(null);
                }}
              >
                Excluir
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
