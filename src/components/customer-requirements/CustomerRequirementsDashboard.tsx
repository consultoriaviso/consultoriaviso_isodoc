
import { useState, useEffect } from "react";
import { useCustomerRequirements } from "@/hooks/useCustomerRequirements";
import { CustomerRequirementsStats } from "./CustomerRequirementsStats";
import { CustomerRequirementsCharts } from "./CustomerRequirementsCharts";
import { CustomerRequirementsList } from "./CustomerRequirementsList";
import { RequirementDialog } from "./RequirementDialog";
import { ReviewDialog } from "./ReviewDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export function CustomerRequirementsDashboard() {
  const {
    searchRequirements,
    getStats,
    getChartData,
    statusFilter,
    setStatusFilter,
    clientFilter,
    setClientFilter,
    searchTerm,
    setSearchTerm,
    mockClients
  } = useCustomerRequirements();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [selectedRequirementId, setSelectedRequirementId] = useState<string | null>(null);

  useEffect(() => {
    searchRequirements();
  }, [statusFilter, clientFilter, searchTerm]);

  const handleCreateRequirement = () => {
    setSelectedRequirementId(null);
    setIsCreateDialogOpen(true);
  };

  const handleEditRequirement = (id: string) => {
    setSelectedRequirementId(id);
    setIsCreateDialogOpen(true);
  };

  const handleReviewRequirement = (id: string) => {
    setSelectedRequirementId(id);
    setIsReviewDialogOpen(true);
  };

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Gestão de Requisitos de Cliente</h1>
        <Button onClick={handleCreateRequirement}>Novo Requisito</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Pesquisar</label>
              <Input 
                placeholder="Pesquisar por título, cliente ou código"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Status</label>
              <Select 
                value={statusFilter} 
                onValueChange={(value) => setStatusFilter(value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="Draft">Rascunho</SelectItem>
                  <SelectItem value="UnderReview">Em Revisão</SelectItem>
                  <SelectItem value="Approved">Aprovado</SelectItem>
                  <SelectItem value="Rejected">Rejeitado</SelectItem>
                  <SelectItem value="Delivered">Entregue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Cliente</label>
              <Select 
                value={clientFilter} 
                onValueChange={(value) => setClientFilter(value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todos os clientes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os clientes</SelectItem>
                  {mockClients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <CustomerRequirementsStats stats={getStats()} />
      
      <CustomerRequirementsCharts chartData={getChartData()} />
      
      <CustomerRequirementsList 
        onEdit={handleEditRequirement}
        onReview={handleReviewRequirement}
      />
      
      <RequirementDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        requirementId={selectedRequirementId}
      />
      
      <ReviewDialog
        isOpen={isReviewDialogOpen}
        onOpenChange={setIsReviewDialogOpen}
        requirementId={selectedRequirementId}
      />
    </div>
  );
}
