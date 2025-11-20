
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Download, Plus, Eye, Edit, Trash2 } from "lucide-react";
import { RiskOpportunity } from "@/types/risk-opportunity";
import { MultiStandardRiskOpportunity } from "@/types/multi-standard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RiskOpportunityDialog } from "./RiskOpportunityDialog";

export function RisksOpportunitiesList() {
  const [loading, setLoading] = useState(true);
  const [risksOpportunities, setRisksOpportunities] = useState<MultiStandardRiskOpportunity[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  useEffect(() => {
    fetchRisksOpportunities();
  }, []);

  const fetchRisksOpportunities = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('risks_opportunities')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        // Transform data to include required multi-standard fields
        const transformedData = data.map(item => ({
          ...item,
          applicable_standards: item.applicable_standards || ['ISO_9001'],
          system_type: item.system_type || 'specific',
          specific_fields: item.specific_fields || {},
        })) as MultiStandardRiskOpportunity[];
        
        setRisksOpportunities(transformedData);
      }
    } catch (error) {
      console.error('Error fetching risks and opportunities:', error);
      toast.error('Erro ao carregar riscos e oportunidades');
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = risksOpportunities.filter(item => {
    const matchesSearch = item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.context && item.context.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesType = typeFilter === "all" || item.type === typeFilter;
    const matchesPriority = priorityFilter === "all" || item.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesType && matchesPriority;
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este item?')) return;

    try {
      const { error } = await supabase
        .from('risks_opportunities')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Item excluído com sucesso!');
      fetchRisksOpportunities();
    } catch (error) {
      console.error('Error deleting item:', error);
      toast.error('Erro ao excluir item');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aberto': return 'destructive';
      case 'em_andamento': return 'secondary';
      case 'resolvido': return 'default';
      default: return 'secondary';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'alta': return 'destructive';
      case 'media': return 'secondary';
      case 'baixa': return 'outline';
      default: return 'secondary';
    }
  };

  const getTypeColor = (type: string) => {
    return type === 'risco' ? 'destructive' : 'default';
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'aberto': return 'Aberto';
      case 'em_andamento': return 'Em Andamento';
      case 'resolvido': return 'Resolvido';
      default: return status;
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'alta': return 'Alta';
      case 'media': return 'Média';
      case 'baixa': return 'Baixa';
      default: return priority;
    }
  };

  const getTypeLabel = (type: string) => {
    return type === 'risco' ? 'Risco' : 'Oportunidade';
  };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar riscos e oportunidades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          
          <div className="flex gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="risco">Riscos</SelectItem>
                <SelectItem value="oportunidade">Oportunidades</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="aberto">Aberto</SelectItem>
                <SelectItem value="em_andamento">Em Andamento</SelectItem>
                <SelectItem value="resolvido">Resolvido</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="alta">Alta</SelectItem>
                <SelectItem value="media">Média</SelectItem>
                <SelectItem value="baixa">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <RiskOpportunityDialog 
            trigger={
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar
              </Button>
            }
            onSave={fetchRisksOpportunities}
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredItems.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={getTypeColor(item.type)}>
                      {getTypeLabel(item.type)}
                    </Badge>
                    <Badge variant={getPriorityColor(item.priority)}>
                      {getPriorityLabel(item.priority)}
                    </Badge>
                    <Badge variant={getStatusColor(item.status)}>
                      {getStatusLabel(item.status)}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{item.description}</CardTitle>
                  {item.context && (
                    <p className="text-sm text-muted-foreground">{item.context}</p>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <RiskOpportunityDialog 
                    trigger={
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    }
                    riskOpportunity={item}
                    onSave={fetchRisksOpportunities}
                  />
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <strong>Probabilidade:</strong> {item.probability}/5
                </div>
                <div>
                  <strong>Impacto:</strong> {item.impact}/5
                </div>
                <div>
                  <strong>Score:</strong> {item.probability * item.impact}
                </div>
                {item.applicable_standards && item.applicable_standards.length > 0 && (
                  <div className="md:col-span-3">
                    <strong>Normas Aplicáveis:</strong> {item.applicable_standards.join(', ')}
                  </div>
                )}
                {item.proposed_action && (
                  <div className="md:col-span-3">
                    <strong>Ação Proposta:</strong> {item.proposed_action}
                  </div>
                )}
                {item.deadline && (
                  <div>
                    <strong>Prazo:</strong> {new Date(item.deadline).toLocaleDateString('pt-BR')}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          Nenhum risco ou oportunidade encontrado.
        </div>
      )}
    </div>
  );
}
