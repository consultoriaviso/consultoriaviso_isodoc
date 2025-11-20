
import { PageLayout } from "@/components/layout/PageLayout";
import { CalibrationDashboard } from "@/components/calibration/CalibrationDashboard";
import { useEffect } from "react";

export function CalibrationManagement() {
  // Set custom font for the Calibration Management module
  useEffect(() => {
    // Add Google Font Link to the head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);

    // Apply the font to this specific module
    const style = document.createElement('style');
    style.textContent = `
      .calibration-management-container {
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
      title="Gestão de Calibração"
      description="Gerencie as calibrações de equipamentos de medição"
      backUrl="/dashboard"
      className="calibration-management-container bg-gray-50"
    >
      <CalibrationDashboard />
    </PageLayout>
  );
}
