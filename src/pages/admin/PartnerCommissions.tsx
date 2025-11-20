
import { AdminLayout } from "@/components/layout/AdminLayout";
import { CommissionsManagement } from "@/components/partners/CommissionsManagement";
import { Button } from "@/components/ui/button";

export default function PartnerCommissionsPage() {
  return (
    <AdminLayout>
      <div className="container py-10">
        <div className="mb-4">
          <Button variant="link" onClick={() => window.location.assign('/dashboard')} className="px-0">
            ◀ Voltar ao Painel de Controle
          </Button>
        </div>
        <CommissionsManagement />
      </div>
    </AdminLayout>
  );
}
