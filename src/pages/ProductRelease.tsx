
import { PageLayout } from "@/components/layout/PageLayout";
import { ProductReleaseDashboard } from "@/components/product-release/ProductReleaseDashboard";

export function ProductRelease() {
  return (
    <PageLayout 
      title="Liberação de Produtos" 
      description="Gerencie e monitore o processo de liberação de produtos"
      backUrl="/dashboard"
    >
      <ProductReleaseDashboard />
    </PageLayout>
  );
}
