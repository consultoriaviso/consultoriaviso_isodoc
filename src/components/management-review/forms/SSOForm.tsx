
import { Control } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Shield } from "lucide-react";
import { MultiStandardManagementReview } from "@/types/multi-standard-management-review";

interface SSOFormProps {
  control: Control<Partial<MultiStandardManagementReview>>;
  isReadOnly: boolean;
}

export function SSOForm({ control, isReadOnly }: SSOFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-orange-600" />
          Dados de SSO (ISO 45001)
          <Badge variant="outline" className="text-orange-600">
            Segurança
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={control}
          name="ssoData.riskAssessmentEffectiveness"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Eficácia da Avaliação de Riscos</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  disabled={isReadOnly}
                  placeholder="Análise da eficácia dos processos de avaliação de riscos de SSO..."
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="ssoData.workerParticipationFeedback"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Feedback da Participação dos Trabalhadores</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  disabled={isReadOnly}
                  placeholder="Revisão do feedback e participação dos trabalhadores em SSO..."
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="ssoData.healthSurveillanceResults"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Resultados da Vigilância da Saúde</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  disabled={isReadOnly}
                  placeholder="Análise dos resultados da vigilância da saúde ocupacional..."
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="ssoData.emergencyResponseEffectiveness"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Eficácia da Resposta a Emergências</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  disabled={isReadOnly}
                  placeholder="Avaliação da eficácia dos procedimentos de resposta a emergências..."
                  rows={3}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FormLabel>Identificação de Perigos</FormLabel>
            <div className="mt-2 p-3 bg-orange-50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Dados serão integrados automaticamente do módulo de Perigos e Riscos
              </p>
            </div>
          </div>
          
          <div>
            <FormLabel>Acidentes e Incidentes</FormLabel>
            <div className="mt-2 p-3 bg-orange-50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Dados serão integrados automaticamente do módulo de Não Conformidades SSO
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
