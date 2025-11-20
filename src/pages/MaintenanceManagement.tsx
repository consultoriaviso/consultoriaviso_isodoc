
import { PageLayout } from "@/components/layout/PageLayout";
import { MaintenanceDashboard } from "@/components/maintenance/MaintenanceDashboard";
import { useEffect } from "react";

export function MaintenanceManagement() {
  // Set custom font for the Maintenance Management module
  useEffect(() => {
    // Add Google Font Link to the head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);

    // Apply the font to this specific module
    const style = document.createElement('style');
    style.textContent = `
      .maintenance-management-container {
        font-family: 'Inter', sans-serif;
      }
    `;
    document.head.appendChild(style);

    // Clean up on unmount
    return () => {
      document.head.removeChild(link);
      document.head.removeChild(style);
    };
  }, []);

  return (
    <PageLayout
      title="Gestão de Manutenção"
      description="Gerencie as manutenções de equipamentos e instalações físicas"
      backUrl="/dashboard"
      className="maintenance-management-container bg-gray-50"
    >
      <MaintenanceDashboard />
    </PageLayout>
  );
}
