
import { PageLayout } from "@/components/layout/PageLayout";

export function CustomerRequirements() {
  return (
    <PageLayout
      title="Requisitos do Cliente"
      description="Gerencie os requisitos e especificações dos clientes"
      backUrl="/dashboard"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* CustomerRequirements content will go here */}
        <p>O conteúdo dos requisitos do cliente será exibido aqui.</p>
      </div>
    </PageLayout>
  );
}
