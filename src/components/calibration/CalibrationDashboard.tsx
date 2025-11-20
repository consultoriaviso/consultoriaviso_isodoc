
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CalibrationStats, ISOStandard } from "@/types/calibration";
import { Button } from "@/components/ui/button";
import { BarChart2 } from "lucide-react";
import { CalibrationStatCards } from "./CalibrationStatCards";
import { CalibrationCharts } from "./CalibrationCharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EquipmentList } from "./EquipmentList";
import { CalibrationList } from "./CalibrationList";
import { toast } from "sonner";

export function CalibrationDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");

  // Query to fetch calibration statistics with multi-standard support
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["calibration-stats"],
    queryFn: async () => {
      try {
        // Get equipment stats with multi-standard fields
        const { data: equipmentData, error: equipmentError } = await supabase
          .from("equipment")
          .select("*");

        if (equipmentError) throw equipmentError;

        // Get calibrations
        const { data: calibrationsData, error: calibrationsError } = await supabase
          .from("calibrations")
          .select("*");

        if (calibrationsError) throw calibrationsError;

        const now = new Date();
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);

        // Calculate overall statistics
        const totalEquipment = equipmentData.length;
        const calibratedEquipment = equipmentData.filter(item => 
          item.last_calibration_date && item.next_calibration_date && new Date(item.next_calibration_date) > now
        ).length;
        const pendingCalibration = equipmentData.filter(item => 
          !item.last_calibration_date || !item.next_calibration_date
        ).length;
        const lateCalibration = equipmentData.filter(item => 
          item.next_calibration_date && new Date(item.next_calibration_date) < now
        ).length;
        const nextMonthCalibrations = equipmentData.filter(item => 
          item.next_calibration_date && 
          new Date(item.next_calibration_date) > now && 
          new Date(item.next_calibration_date) < nextMonth
        ).length;

        // Calculate statistics by standard
        const equipmentByStandard: Record<ISOStandard, number> = {
          ISO_9001: 0,
          ISO_14001: 0,
          ISO_45001: 0
        };

        const criticalEquipmentByStandard: Record<ISOStandard, number> = {
          ISO_9001: 0,
          ISO_14001: 0,
          ISO_45001: 0
        };

        const overdueByStandard: Record<ISOStandard, number> = {
          ISO_9001: 0,
          ISO_14001: 0,
          ISO_45001: 0
        };

        equipmentData.forEach(item => {
          const applicableStandards = item.applicable_standards || ['ISO_9001'];
          const criticalityByStandard = item.criticality_by_standard || {};
          const isOverdue = item.next_calibration_date && new Date(item.next_calibration_date) < now;

          applicableStandards.forEach((standard: ISOStandard) => {
            equipmentByStandard[standard]++;
            
            // Check if equipment is critical for this standard
            const criticality = criticalityByStandard[standard];
            if (criticality === 'high' || criticality === 'critical') {
              criticalEquipmentByStandard[standard]++;
            }

            // Count overdue equipment
            if (isOverdue) {
              overdueByStandard[standard]++;
            }
          });
        });

        return {
          totalEquipment,
          calibratedEquipment,
          pendingCalibration,
          lateCalibration,
          nextMonthCalibrations,
          equipmentByStandard,
          criticalEquipmentByStandard,
          overdueByStandard
        } as CalibrationStats;
      } catch (error) {
        console.error("Error fetching calibration stats:", error);
        toast.error("Erro ao carregar estatísticas de calibração");
        throw error;
      }
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Gestão de Calibração Multi-Standard</h2>
        <Button onClick={() => window.print()} variant="outline" className="flex gap-2">
          <BarChart2 className="h-4 w-4" />
          Gerar Relatório
        </Button>
      </div>

      <Tabs
        defaultValue="dashboard"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid grid-cols-3 mb-4">
          <TabsTrigger value="dashboard">Painel</TabsTrigger>
          <TabsTrigger value="equipment">Equipamentos</TabsTrigger>
          <TabsTrigger value="calibrations">Calibrações</TabsTrigger>
        </TabsList>
        
        <TabsContent value="dashboard" className="space-y-6">
          <CalibrationStatCards stats={stats} isLoading={statsLoading} />
          <CalibrationCharts />
        </TabsContent>

        <TabsContent value="equipment">
          <EquipmentList />
        </TabsContent>

        <TabsContent value="calibrations">
          <CalibrationList />
        </TabsContent>
      </Tabs>
    </div>
  );
}
