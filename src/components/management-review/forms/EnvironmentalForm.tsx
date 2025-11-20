
import { Control } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TreePine } from "lucide-react";
import { MultiStandardManagementReview } from "@/types/multi-standard-management-review";

interface EnvironmentalFormProps {
  control: Control<Partial<MultiStandardManagementReview>>;
  isReadOnly: boolean;
}

export function EnvironmentalForm({ control, isReadOnly }: EnvironmentalFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TreePine className="h-5 w-5 text-green-600" />
          Dados Ambientais (ISO 14001)
          <Badge variant="outline" className="text-green-600">
            Ambiental
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={control}
          name="environmentalData.legalComplianceStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status da Conformidade Legal</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  disabled={isReadOnly}
                  placeholder="Avaliação do cumprimento dos requisitos legais e outros requisitos aplicáveis..."
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="environmentalData.emergencyPreparednessReview"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Revisão da Preparação para Emergências</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  disabled={isReadOnly}
                  placeholder="Análise da eficácia dos procedimentos de emergência ambiental..."
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="environmentalData.stakeholderCommunications"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Comunicações com Partes Interessadas</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  disabled={isReadOnly}
                  placeholder="Revisão das comunicações ambientais com partes interessadas externas..."
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FormLabel>Aspectos Ambientais Significativos</FormLabel>
            <div className="mt-2 p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Dados serão integrados automaticamente do módulo de Aspectos e Impactos
              </p>
            </div>
          </div>
          
          <div>
            <FormLabel>Incidentes Ambientais</FormLabel>
            <div className="mt-2 p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Dados serão integrados automaticamente do módulo de Não Conformidades
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
