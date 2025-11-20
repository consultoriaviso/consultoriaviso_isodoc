
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, PenSquare, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProductRelease } from "@/types/product-release";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductReleaseListProps {
  releases: ProductRelease[];
  onEditRelease: (release: ProductRelease) => void;
  onVerifyRelease: (release: ProductRelease) => void;
  isLoading: boolean;
}

export function ProductReleaseList({ 
  releases, 
  onEditRelease, 
  onVerifyRelease, 
  isLoading 
}: ProductReleaseListProps) {
  
  function getStatusBadgeProps(status: string) {
    switch (status) {
      case "Draft":
        return { variant: "outline" as const, children: "Rascunho" };
      case "UnderVerification":
        return { variant: "secondary" as const, children: "Em Verificação" };
      case "Approved":
        return { variant: "secondary" as const, children: "Aprovado" };
      case "Rejected":
        return { variant: "destructive" as const, children: "Rejeitado" };
      case "Released":
        return { variant: "default" as const, children: "Liberado" };
      default:
        return { variant: "outline" as const, children: status };
    }
  }

  if (isLoading) {
    return (
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle>Liberações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between border-b pb-4">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <div className="flex space-x-2">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Liberações</CardTitle>
      </CardHeader>
      <CardContent>
        {releases.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            Nenhuma liberação encontrada com os filtros atuais.
          </div>
        ) : (
          <div className="space-y-4">
            {releases.map((release) => (
              <div key={release.id} className="flex items-center justify-between border-b pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{release.code}</span>
                    <Badge {...getStatusBadgeProps(release.status)} />
                  </div>
                  <p className="text-sm text-muted-foreground">{release.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {release.releaseDate 
                      ? `Liberado em: ${formatDate(release.releaseDate)}` 
                      : `Criado em: ${formatDate(release.createdAt)}`}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => onEditRelease(release)} title="Editar">
                    <PenSquare className="h-4 w-4" />
                  </Button>
                  {release.status === "UnderVerification" && (
                    <Button variant="ghost" size="icon" onClick={() => onVerifyRelease(release)} title="Verificar">
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
