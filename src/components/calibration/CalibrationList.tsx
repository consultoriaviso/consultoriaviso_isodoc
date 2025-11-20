
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calibration, Equipment } from "@/types/calibration";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Pencil, CheckCircle2, XCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { CalibrationDialog } from "./CalibrationDialog";
import { Badge } from "@/components/ui/badge";

export function CalibrationList() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCalibration, setSelectedCalibration] = useState<Calibration | null>(null);

  const { data: calibrations, isLoading, refetch } = useQuery({
    queryKey: ["calibrations"],
    queryFn: async () => {
      // First, get all equipment to use for lookups
      const { data: equipmentData, error: equipmentError } = await supabase
        .from("equipment")
        .select("id, name");

      if (equipmentError) {
        toast.error("Erro ao carregar equipamentos");
        throw equipmentError;
      }

      const equipmentMap = new Map<string, string>();
      equipmentData.forEach((item) => {
        equipmentMap.set(item.id, item.name);
      });

      // Now get calibrations
      const { data, error } = await supabase
        .from("calibrations")
        .select("*")
        .order("planned_date", { ascending: false });

      if (error) {
        toast.error("Erro ao carregar calibrações");
        throw error;
      }

      return data.map((item) => ({
        id: item.id,
        equipmentId: item.equipment_id,
        equipmentName: equipmentMap.get(item.equipment_id) || "Desconhecido",
        type: item.type as Calibration["type"],
        referenceStandard: item.reference_standard,
        responsibleId: item.responsible_id,
        plannedDate: item.planned_date,
        executionDate: item.execution_date,
        result: item.result as Calibration["result"],
        certificateUrl: item.certificate_url,
        temperature: item.temperature,
        humidity: item.humidity,
        evidenceUrls: item.evidence_urls,
        statusPostCalibration: item.status_post_calibration as Calibration["statusPostCalibration"],
        validationDate: item.validation_date,
        validationResponsibleId: item.validation_responsible_id,
        maintenanceNotes: item.maintenance_notes,
        createdAt: item.created_at,
      })) as Calibration[];
    },
  });

  const { data: equipment } = useQuery({
    queryKey: ["equipment"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("equipment")
        .select("*")
        .order("name");

      if (error) {
        toast.error("Erro ao carregar equipamentos");
        throw error;
      }

      return data.map((item) => ({
        id: item.id,
        name: item.name,
        serialNumber: item.serial_number,
        category: item.category,
        location: item.location,
        responsibleId: item.responsible_id,
        measurementRange: item.measurement_range,
        tolerance: item.tolerance,
        calibrationFrequency: item.calibration_frequency,
        lastCalibrationDate: item.last_calibration_date,
        nextCalibrationDate: item.next_calibration_date,
        createdAt: item.created_at,
      })) as Equipment[];
    },
  });

  const handleOpenDialog = (calibration?: Calibration) => {
    setSelectedCalibration(calibration || null);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedCalibration(null);
  };

  const handleDialogSaved = () => {
    refetch();
    setIsDialogOpen(false);
    setSelectedCalibration(null);
  };

  function getStatusBadge(calibration: Calibration) {
    if (calibration.result === "Approved") {
      return <Badge className="bg-green-500">Aprovado</Badge>;
    } else if (calibration.result === "Rejected") {
      return <Badge className="bg-red-500">Reprovado</Badge>;
    } else if (calibration.executionDate) {
      return <Badge className="bg-blue-500">Executado</Badge>;
    } else {
      return <Badge variant="outline">Planejado</Badge>;
    }
  }

  function formatDisplayDate(dateString?: string) {
    if (!dateString) return "";
    try {
      return format(parseISO(dateString), "dd/MM/yyyy");
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Lista de Calibrações</h2>
        <Button onClick={() => handleOpenDialog()} className="flex items-center gap-1">
          <PlusCircle className="h-4 w-4" />
          Nova Calibração
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : calibrations && calibrations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {calibrations.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex justify-between">
                  <CardTitle className="text-lg">{item.equipmentName}</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(item)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm text-muted-foreground">
                    Tipo: {item.type === "Internal" ? "Interna" : "Externa"}
                  </p>
                  {getStatusBadge(item)}
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-2 pb-4">
                {item.plannedDate && (
                  <p>Data Planejada: {formatDisplayDate(item.plannedDate)}</p>
                )}
                
                {item.executionDate && (
                  <p>Data de Execução: {formatDisplayDate(item.executionDate)}</p>
                )}
                
                {item.result && (
                  <div className="flex items-center gap-1">
                    {item.result === "Approved" ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span>Resultado: {item.result === "Approved" ? "Aprovado" : "Reprovado"}</span>
                  </div>
                )}
                
                {item.statusPostCalibration && (
                  <p>Status Pós-Calibração: {
                    item.statusPostCalibration === "ApprovedForUse" 
                      ? "Aprovado para Uso" 
                      : item.statusPostCalibration === "NeedsAdjustment"
                        ? "Necessita Ajuste"
                        : "Descartar"
                  }</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <p className="mb-4 text-muted-foreground">Nenhuma calibração cadastrada</p>
            <Button onClick={() => handleOpenDialog()}>Cadastrar Calibração</Button>
          </CardContent>
        </Card>
      )}

      <CalibrationDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        calibration={selectedCalibration}
        equipment={equipment || []}
        onClose={handleCloseDialog}
        onSaved={handleDialogSaved}
      />
    </div>
  );
}
