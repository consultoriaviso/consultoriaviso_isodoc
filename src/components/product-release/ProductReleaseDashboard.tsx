
import { useState, useEffect } from "react";
import { ProductReleaseStats } from "./ProductReleaseStats";
import { ProductReleaseCharts } from "./ProductReleaseCharts";
import { ProductReleaseList } from "./ProductReleaseList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReleaseDialog } from "./ReleaseDialog";
import { VerificationDialog } from "./VerificationDialog";
import { useProductReleases } from "@/hooks/useProductReleases";
import { ProductRelease, ReleaseStatus } from "@/types/product-release";
import { PlusCircle, Filter, Search } from "lucide-react";

export function ProductReleaseDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isVerificationDialogOpen, setIsVerificationDialogOpen] = useState(false);
  const [selectedRelease, setSelectedRelease] = useState<ProductRelease | null>(null);

  const { releases, getStats, isLoading, getReleases } = useProductReleases();

  useEffect(() => {
    getReleases();
  }, [getReleases]);

  const stats = getStats();

  const handleNewRelease = () => {
    setSelectedRelease(null);
    setIsDialogOpen(true);
  };

  const handleEditRelease = (release: ProductRelease) => {
    setSelectedRelease(release);
    setIsDialogOpen(true);
  };

  const handleVerifyRelease = (release: ProductRelease) => {
    setSelectedRelease(release);
    setIsVerificationDialogOpen(true);
  };

  const filteredReleases = releases.filter(release => {
    // Apply search filter
    const matchesSearch = searchTerm === "" || 
      release.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      release.code.toLowerCase().includes(searchTerm.toLowerCase());

    // Apply status filter
    const matchesStatus = statusFilter === "all" || release.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Liberação de Produtos</h1>
          <p className="text-muted-foreground">
            Controle e gerencie o processo de liberação de produtos e serviços
          </p>
        </div>
        <Button onClick={handleNewRelease}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nova Liberação
        </Button>
      </div>

      <ProductReleaseStats stats={stats} />

      <div className="flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar por título ou código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </div>

      {showFilters && (
        <div className="bg-muted/40 p-4 rounded-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Draft">Rascunho</SelectItem>
                  <SelectItem value="UnderVerification">Em Verificação</SelectItem>
                  <SelectItem value="Approved">Aprovado</SelectItem>
                  <SelectItem value="Rejected">Rejeitado</SelectItem>
                  <SelectItem value="Released">Liberado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ProductReleaseCharts releases={releases} />
        <ProductReleaseList 
          releases={filteredReleases} 
          onEditRelease={handleEditRelease}
          onVerifyRelease={handleVerifyRelease}
          isLoading={isLoading}
        />
      </div>

      <ReleaseDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        release={selectedRelease} 
      />
      
      <VerificationDialog 
        open={isVerificationDialogOpen} 
        onOpenChange={setIsVerificationDialogOpen}
        release={selectedRelease} 
      />
    </div>
  );
}
