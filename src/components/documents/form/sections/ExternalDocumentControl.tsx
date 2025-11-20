
import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Building, Users, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ExternalDocumentControlProps {
  isExternalDocument: boolean;
  validityDate?: string;
  sourceOrganization?: string;
  legalRequirementRef?: string;
  targetAudience: string[];
  trainingRequired: boolean;
  onExternalDocumentChange: (value: boolean) => void;
  onValidityDateChange: (value: string) => void;
  onSourceOrganizationChange: (value: string) => void;
  onLegalRequirementChange: (value: string) => void;
  onTargetAudienceChange: (value: string[]) => void;
  onTrainingRequiredChange: (value: boolean) => void;
}

export const ExternalDocumentControl: React.FC<ExternalDocumentControlProps> = ({
  isExternalDocument,
  validityDate,
  sourceOrganization,
  legalRequirementRef,
  targetAudience,
  trainingRequired,
  onExternalDocumentChange,
  onValidityDateChange,
  onSourceOrganizationChange,
  onLegalRequirementChange,
  onTargetAudienceChange,
  onTrainingRequiredChange
}) => {
  const handleTargetAudienceChange = (value: string) => {
    const audiences = value.split(',').map(item => item.trim()).filter(Boolean);
    onTargetAudienceChange(audiences);
  };

  const isValidityDateNear = () => {
    if (!validityDate) return false;
    const today = new Date();
    const validity = new Date(validityDate);
    const diffInDays = (validity.getTime() - today.getTime()) / (1000 * 3600 * 24);
    return diffInDays <= 30 && diffInDays >= 0; // Within 30 days
  };

  const isValidityDateExpired = () => {
    if (!validityDate) return false;
    const today = new Date();
    const validity = new Date(validityDate);
    return validity < today;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-3">
        <Switch
          id="external-document"
          checked={isExternalDocument}
          onCheckedChange={onExternalDocumentChange}
        />
        <Label htmlFor="external-document" className="text-sm font-medium">
          Documento Externo
        </Label>
      </div>

      {isExternalDocument && (
        <Card className="border-orange-200">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Building className="h-4 w-4 text-orange-600" />
              <h4 className="font-medium text-orange-800">Controle de Documento Externo</h4>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Organização de Origem */}
            <div className="space-y-2">
              <Label htmlFor="source-organization">Organização de Origem *</Label>
              <Input
                id="source-organization"
                value={sourceOrganization || ''}
                onChange={(e) => onSourceOrganizationChange(e.target.value)}
                placeholder="Ex: ABNT, ISO, Ministério do Trabalho"
                required={isExternalDocument}
              />
            </div>

            {/* Data de Validade */}
            <div className="space-y-2">
              <Label htmlFor="validity-date">Data de Validade</Label>
              <Input
                id="validity-date"
                type="date"
                value={validityDate || ''}
                onChange={(e) => onValidityDateChange(e.target.value)}
              />
              {validityDate && (
                <div className="flex items-center space-x-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  {isValidityDateExpired() && (
                    <Badge variant="destructive" className="text-xs">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Expirado em {format(new Date(validityDate), 'dd/MM/yyyy', { locale: ptBR })}
                    </Badge>
                  )}
                  {isValidityDateNear() && !isValidityDateExpired() && (
                    <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Expira em {format(new Date(validityDate), 'dd/MM/yyyy', { locale: ptBR })}
                    </Badge>
                  )}
                  {!isValidityDateNear() && !isValidityDateExpired() && (
                    <Badge variant="outline" className="text-xs">
                      Válido até {format(new Date(validityDate), 'dd/MM/yyyy', { locale: ptBR })}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Referência Legal */}
            <div className="space-y-2">
              <Label htmlFor="legal-requirement">Referência Legal/Normativa</Label>
              <Textarea
                id="legal-requirement"
                value={legalRequirementRef || ''}
                onChange={(e) => onLegalRequirementChange(e.target.value)}
                placeholder="Ex: NR-12, ISO 9001:2015, Lei 6.938/81"
                rows={2}
              />
            </div>

            {/* Público-Alvo */}
            <div className="space-y-2">
              <Label htmlFor="target-audience">Público-Alvo</Label>
              <Input
                id="target-audience"
                value={targetAudience.join(', ')}
                onChange={(e) => handleTargetAudienceChange(e.target.value)}
                placeholder="Ex: Operadores, Supervisores, Técnicos de Segurança"
              />
              <p className="text-xs text-gray-500">Separe múltiplos públicos por vírgula</p>
              {targetAudience.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {targetAudience.map((audience, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      <Users className="h-3 w-3 mr-1" />
                      {audience}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Treinamento Obrigatório */}
            <div className="flex items-center space-x-3">
              <Switch
                id="training-required"
                checked={trainingRequired}
                onCheckedChange={onTrainingRequiredChange}
              />
              <Label htmlFor="training-required" className="text-sm">
                Requer Treinamento Obrigatório
              </Label>
            </div>

            {trainingRequired && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-center space-x-2 text-blue-800">
                  <Users className="h-4 w-4" />
                  <span className="text-sm font-medium">Treinamento Obrigatório</span>
                </div>
                <p className="text-xs text-blue-700 mt-1">
                  Este documento será incluído nos programas de treinamento obrigatório
                  para o público-alvo especificado.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
