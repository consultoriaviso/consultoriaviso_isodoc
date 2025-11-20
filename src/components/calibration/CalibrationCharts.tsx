
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Equipment, Calibration } from "@/types/calibration";
import { toast } from "sonner";

export function CalibrationCharts() {
  // Query to fetch calibration data for charts
  const { data: chartData, isLoading } = useQuery({
    queryKey: ["calibration-chart-data"],
    queryFn: async () => {
      try {
        // Get all equipment
        const { data: equipmentData, error: equipmentError } = await supabase
          .from("equipment")
          .select("*");

        if (equipmentError) throw equipmentError;

        // Get all calibrations
        const { data: calibrationsData, error: calibrationsError } = await supabase
          .from("calibrations")
          .select("*");

        if (calibrationsError) throw calibrationsError;

        // Process data for charts
        const now = new Date();

        // Status distribution data
        const statusData = [
          {
            name: "Calibrado",
            value: equipmentData.filter(item => 
              item.last_calibration_date && 
              item.next_calibration_date && 
              new Date(item.next_calibration_date) > now
            ).length,
            color: "#10B981" // Green
          },
          {
            name: "Pendente",
            value: equipmentData.filter(item => 
              !item.last_calibration_date || 
              !item.next_calibration_date
            ).length,
            color: "#FBBF24" // Yellow
          },
          {
            name: "Vencido",
            value: equipmentData.filter(item => 
              item.next_calibration_date && 
              new Date(item.next_calibration_date) < now
            ).length,
            color: "#EF4444" // Red
          },
          {
            name: "Em Calibração",
            value: calibrationsData?.filter(item => 
              item.planned_date && 
              !item.execution_date
            ).length || 0,
            color: "#3B82F6" // Blue
          }
        ];

        // Type distribution data (Internal vs External)
        const typeData = [
          {
            name: "Interna",
            value: calibrationsData?.filter(item => 
              item.type === "Internal"
            ).length || 0,
            color: "#3B82F6" // Blue
          },
          {
            name: "Externa",
            value: calibrationsData?.filter(item => 
              item.type === "External"
            ).length || 0,
            color: "#8B5CF6" // Purple
          }
        ];

        return {
          statusData: statusData.filter(item => item.value > 0),
          typeData: typeData.filter(item => item.value > 0)
        };
      } catch (error) {
        console.error("Error fetching chart data:", error);
        toast.error("Erro ao carregar dados para os gráficos");
        throw error;
      }
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[0, 1].map(index => (
          <Card key={index} className="w-full h-80 animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-64">
              <div className="h-48 w-48 bg-gray-200 rounded-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Status Distribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-md">Distribuição por Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full h-64">
            {chartData?.statusData && chartData.statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {chartData.statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} equipamento(s)`, 'Quantidade']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Não há dados suficientes para exibir o gráfico</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Type Distribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-md">Tipo de Calibração</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full h-64">
            {chartData?.typeData && chartData.typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.typeData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {chartData.typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} calibração(ões)`, 'Quantidade']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Não há dados de calibração suficientes</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
