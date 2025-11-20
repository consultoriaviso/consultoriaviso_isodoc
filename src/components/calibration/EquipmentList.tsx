
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Equipment, ISOStandard, STANDARD_LABELS, CATEGORY_LABELS, CRITICALITY_LABELS } from "@/types/calibration";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Pencil, Calendar, Filter } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { EquipmentDialog } from "./EquipmentDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export function EquipmentList() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [standardFilter, setStandardFilter] = useState<ISOStandard | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: equipment, isLoading, refetch } = useQuery({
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
        // Multi-standard fields
        applicable_standards: item.applicable_standards || ['ISO_9001'],
        criticality_by_standard: item.criticality_by_standard || { ISO_9001: 'medium' },
        environmental_fields: item.environmental_fields,
        safety_fields: item.safety_fields,
        createdAt: item.created_at,
      })) as Equipment[];
    },
  });

  const handleOpenDialog = (equipment?: Equipment) => {
    setSelectedEquipment(equipment || null);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedEquipment(null);
  };

  const handleDialogSaved = () => {
    refetch();
    setIsDialogOpen(false);
    setSelectedEquipment(null);
  };
  
  function formatDisplayDate(dateString?: string) {
    if (!dateString) return "";
    try {
      return format(parseISO(dateString), "dd/MM/yyyy");
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  }

  // Filter equipment based on search and standard
  const filteredEquipment = equipment?.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStandard = standardFilter === 'all' || 
                           item.applicable_standards.includes(standardFilter);
    
    return matchesSearch && matchesStandard;
  }) || [];

  const getStandardBadgeColor = (standard: ISOStandard) => {
    switch (standard) {
      case 'ISO_9001': return 'bg-blue-100 text-blue-800';
      case 'ISO_14001': return 'bg-green-100 text-green-800';
      case 'ISO_45001': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCriticalityBadgeColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Lista de Equipamentos</h2>
        <Button onClick={() => handleOpenDialog()} className="flex items-center gap-1">
          <PlusCircle className="h-4 w-4" />
          Novo Equipamento
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <Input
            placeholder="Buscar equipamentos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          value={standardFilter}
          onValueChange={(value) => setStandardFilter(value as ISOStandard | 'all')}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrar por norma" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as normas</SelectItem>
            <SelectItem value="ISO_9001">ISO 9001</SelectItem>
            <SelectItem value="ISO_14001">ISO 14001</SelectItem>
            <SelectItem value="ISO_45001">ISO 45001</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredEquipment.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEquipment.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    {item.serialNumber && (
                      <p className="text-sm text-muted-foreground">Nº de Série: {item.serialNumber}</p>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(item)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Standards badges */}
                <div className="flex flex-wrap gap-1 mt-2">
                  {item.applicable_standards.map((standard) => (
                    <Badge key={standard} className={getStandardBadgeColor(standard)}>
                      {standard.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              
              <CardContent className="text-sm space-y-2 pb-4">
                {item.category && (
                  <p>Categoria: {CATEGORY_LABELS[item.category] || item.category}</p>
                )}
                {item.location && <p>Localização: {item.location}</p>}
                <p>Frequência de Calibração: {item.calibrationFrequency} dias</p>
                
                {/* Criticality by standard */}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-600">Criticidade:</p>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(item.criticality_by_standard).map(([standard, level]) => (
                      <Badge key={standard} variant="outline" className={getCriticalityBadgeColor(level)}>
                        {standard.replace('_', ' ')}: {CRITICALITY_LABELS[level as keyof typeof CRITICALITY_LABELS]}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                {item.nextCalibrationDate && (
                  <div className="flex items-center gap-1 font-medium">
                    <Calendar className="h-4 w-4" />
                    <span>Próxima Calibração: {formatDisplayDate(item.nextCalibrationDate)}</span>
                  </div>
                )}

                {/* Environmental info */}
                {item.environmental_fields && Object.keys(item.environmental_fields).length > 0 && (
                  <div className="text-xs text-green-700 bg-green-50 p-2 rounded">
                    <p className="font-medium">Monitoramento Ambiental:</p>
                    {item.environmental_fields.environmental_parameter && (
                      <p>Parâmetro: {item.environmental_fields.environmental_parameter}</p>
                    )}
                  </div>
                )}

                {/* Safety info */}
                {item.safety_fields && Object.keys(item.safety_fields).length > 0 && (
                  <div className="text-xs text-orange-700 bg-orange-50 p-2 rounded">
                    <p className="font-medium">Monitoramento SSO:</p>
                    {item.safety_fields.hazard_monitored && (
                      <p>Perigo: {item.safety_fields.hazard_monitored}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <p className="mb-4 text-muted-foreground">
              {searchTerm || standardFilter !== 'all' 
                ? "Nenhum equipamento encontrado com os filtros aplicados" 
                : "Nenhum equipamento cadastrado"
              }
            </p>
            <Button onClick={() => handleOpenDialog()}>Cadastrar Equipamento</Button>
          </CardContent>
        </Card>
      )}

      <EquipmentDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        equipment={selectedEquipment}
        onClose={handleCloseDialog}
        onSaved={handleDialogSaved}
      />
    </div>
  );
}
