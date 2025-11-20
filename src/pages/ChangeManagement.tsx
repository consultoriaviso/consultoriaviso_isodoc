
import { PageLayout } from "@/components/layout/PageLayout";
import { MultiStandardDashboard } from "@/components/change-management/MultiStandardDashboard";
import { useEffect } from "react";

export function ChangeManagement() {
  // Set custom font for the Change Management module
  useEffect(() => {
    // Add Google Font Link to the head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);

    // Apply the font to this specific module
    const style = document.createElement('style');
    style.textContent = `
      .change-management-container {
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
      title="Gestão de Mudanças Multi-Normas"
      description="Gerencie mudanças integradas para ISO 9001, ISO 14001 e ISO 45001"
      backUrl="/dashboard"
      className="change-management-container bg-gray-50"
    >
      <MultiStandardDashboard />
    </PageLayout>
  );
}
