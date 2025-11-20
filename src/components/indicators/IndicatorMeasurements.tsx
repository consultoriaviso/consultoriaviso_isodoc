
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { useIndicatorsQuery, useIndicatorMeasurementsQuery, useAddIndicatorMeasurementMutation } from "@/hooks/useIndicatorMeasurements";

export const IndicatorMeasurements = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string | null>(null);
  const [measurementValue, setMeasurementValue] = useState<string>("");
  const [comment, setComment] = useState<string>("");

  const { data: indicators, isLoading: isLoadingIndicators, isError: isErrorIndicators } = useIndicatorsQuery();
  const { data: measurements, isLoading: isLoadingMeasurements, isError: isErrorMeasurements } = useIndicatorMeasurementsQuery(selectedIndicatorId);
  const addMeasurementMutation = useAddIndicatorMeasurementMutation();

  const handleAddMeasurement = () => {
    if (!selectedIndicatorId || !date || !measurementValue) return;

    addMeasurementMutation.mutate({
      indicatorId: selectedIndicatorId,
      date: date.toISOString(),
      value: parseFloat(measurementValue),
      notes: comment
    }, {
      onSuccess: () => {
        setMeasurementValue("");
        setComment("");
        setDate(new Date());
      }
    });
  };

  const selectedIndicatorData = indicators?.find(i => i.id === selectedIndicatorId);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Nova Medição</h3>
          
          <div className="space-y-2">
            <Label htmlFor="indicator">Indicador</Label>
            {isLoadingIndicators ? (
              <Skeleton className="h-10 w-full" />
            ) : isErrorIndicators ? (
              <div className="text-red-500">Erro ao carregar indicadores.</div>
            ) : (
              <Select 
                value={selectedIndicatorId ?? ''} 
                onValueChange={setSelectedIndicatorId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um indicador" />
                </SelectTrigger>
                <SelectContent>
                  {indicators?.map(indicator => (
                    <SelectItem key={indicator.id} value={indicator.id}>
                      {indicator.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="date">Data da Medição</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP", { locale: ptBR }) : "Selecione uma data"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="value">Valor</Label>
            <div className="flex items-center space-x-2">
              <Input
                id="value"
                type="number"
                value={measurementValue}
                onChange={(e) => setMeasurementValue(e.target.value)}
                placeholder="Ex: 95"
              />
              <span className="text-muted-foreground">
                {selectedIndicatorData?.unit === "percentage" ? "%" : ""}
              </span>
            </div>
            {selectedIndicatorData && (
              <p className="text-xs text-muted-foreground">
                Meta: {selectedIndicatorData.target}{selectedIndicatorData.unit === "percentage" ? "%" : ""}
              </p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="comment">Comentário (opcional)</Label>
            <Input
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Observações sobre esta medição"
            />
          </div>
          
          <Button onClick={handleAddMeasurement} disabled={!selectedIndicatorId || !date || !measurementValue || addMeasurementMutation.isPending}>
            {addMeasurementMutation.isPending ? 'Adicionando...' : 'Adicionar Medição'}
          </Button>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-4">Últimas Medições</h3>
          
          {isLoadingMeasurements ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : isErrorMeasurements ? (
             <div className="text-center p-4 border rounded-md text-red-500">
              Erro ao carregar medições.
            </div>
          ) : !selectedIndicatorId ? (
            <div className="text-center p-4 border rounded-md text-muted-foreground">
              Selecione um indicador para ver as medições.
            </div>
          ) : measurements && measurements.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Comentário</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {measurements.map((measurement) => {
                  const isMetaAchieved = selectedIndicatorData 
                    ? (selectedIndicatorData.higher_is_better ?? true)
                      ? measurement.value >= selectedIndicatorData.target
                      : measurement.value <= selectedIndicatorData.target
                    : false;

                  return (
                    <TableRow key={measurement.id}>
                      <TableCell>
                        {format(new Date(measurement.date), 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell>
                        {measurement.value}
                        {selectedIndicatorData?.unit === "percentage" ? "%" : ""}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {isMetaAchieved ? (
                            <>
                              <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                              <span className="text-green-600">Meta atingida</span>
                            </>
                          ) : (
                            <>
                              <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
                              <span className="text-red-600">Fora da meta</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {measurement.notes || "-"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center p-4 border rounded-md text-muted-foreground">
              Nenhuma medição registrada para este indicador
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
