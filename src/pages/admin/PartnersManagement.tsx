
import { AdminLayout } from "@/components/layout/AdminLayout";
import { PartnersManagement as PartnersManagementComponent } from "@/components/partners/PartnersManagement";
import { Button } from "@/components/ui/button";

export default function PartnersManagementPage() {
  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="mb-4">
          <Button variant="link" onClick={() => window.location.assign('/dashboard')} className="px-0">
            ◀ Voltar ao Painel de Controle
          </Button>
        </div>
        <PartnersManagementComponent />
      </div>
    </AdminLayout>
  );
}
