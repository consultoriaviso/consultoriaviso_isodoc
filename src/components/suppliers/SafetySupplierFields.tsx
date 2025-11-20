
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Shield, AlertTriangle } from "lucide-react";
import { SafetyCertification } from "@/types/multi-standard-supplier";

interface SafetySupplierFieldsProps {
  certifications: SafetyCertification[];
  onChange: (certifications: SafetyCertification[]) => void;
}

export const SafetySupplierFields: React.FC<SafetySupplierFieldsProps> = ({
  certifications,
  onChange
}) => {
  const addCertification = () => {
    const newCertification: SafetyCertification = {
      id: Date.now().toString(),
      certification_type: 'nr',
      name: '',
      issuing_body: '',
      issue_date: '',
      expiry_date: '',
      scope: '',
      status: 'valid'
    };
    onChange([...certifications, newCertification]);
  };

  const updateCertification = (index: number, field: keyof SafetyCertification, value: any) => {
    const updatedCertifications = [...certifications];
    updatedCertifications[index] = { ...updatedCertifications[index], [field]: value };
    onChange(updatedCertifications);
  };

  const removeCertification = (index: number) => {
    onChange(certifications.filter((_, i) => i !== index));
  };

  const getCertificationTypeColor = (type: string) => {
    switch (type) {
      case 'nr': return 'bg-red-100 text-red-800';
      case 'ohsas': return 'bg-orange-100 text-orange-800';
      case 'iso45001': return 'bg-blue-100 text-blue-800';
      case 'other': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valid': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getNROptions = () => [
    'NR-1 - Disposições Gerais',
    'NR-4 - Serviços Especializados em Engenharia de Segurança',
    'NR-6 - Equipamento de Proteção Individual',
    'NR-10 - Segurança em Instalações e Serviços em Eletricidade',
    'NR-12 - Segurança no Trabalho em Máquinas e Equipamentos',
    'NR-15 - Atividades e Operações Insalubres',
    'NR-16 - Atividades e Operações Perigosas',
    'NR-18 - Condições e Meio Ambiente de Trabalho na Indústria da Construção',
    'NR-23 - Proteção Contra Incêndios',
    'NR-33 - Segurança e Saúde nos Trabalhos em Espaços Confinados',
    'NR-35 - Trabalho em Altura'
  ];

  return (
    <Card className="border-orange-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-4 w-4 text-orange-600" />
            <h4 className="font-medium text-orange-800">Certificações de SSO (ISO 45001)</h4>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCertification}
            className="border-orange-300 text-orange-700 hover:bg-orange-50"
          >
            <Plus className="h-3 w-3 mr-1" />
            Adicionar Certificação
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {certifications.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>Nenhuma certificação de SSO cadastrada</p>
            <p className="text-sm">Clique em "Adicionar Certificação" para começar</p>
          </div>
        ) : (
          certifications.map((certification, index) => (
            <Card key={certification.id} className="border-gray-200">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Badge className={getCertificationTypeColor(certification.certification_type)}>
                      {certification.certification_type === 'nr' ? 'NR' :
                       certification.certification_type === 'ohsas' ? 'OHSAS' :
                       certification.certification_type === 'iso45001' ? 'ISO 45001' : 'Outros'}
                    </Badge>
                    <Badge className={getStatusColor(certification.status)}>
                      {certification.status === 'valid' ? 'Válida' :
                       certification.status === 'expired' ? 'Vencida' : 'Suspensa'}
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCertification(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <Label htmlFor={`cert-type-${index}`}>Tipo de Certificação</Label>
                    <select
                      id={`cert-type-${index}`}
                      className="w-full p-2 border rounded-md"
                      value={certification.certification_type}
                      onChange={(e) => updateCertification(index, 'certification_type', e.target.value)}
                    >
                      <option value="nr">Norma Regulamentadora (NR)</option>
                      <option value="ohsas">OHSAS 18001</option>
                      <option value="iso45001">ISO 45001</option>
                      <option value="other">Outros</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor={`cert-name-${index}`}>Nome da Certificação</Label>
                    {certification.certification_type === 'nr' ? (
                      <select
                        id={`cert-name-${index}`}
                        className="w-full p-2 border rounded-md"
                        value={certification.name}
                        onChange={(e) => updateCertification(index, 'name', e.target.value)}
                      >
                        <option value="">Selecione uma NR</option>
                        {getNROptions().map((nr) => (
                          <option key={nr} value={nr}>{nr}</option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        id={`cert-name-${index}`}
                        value={certification.name}
                        onChange={(e) => updateCertification(index, 'name', e.target.value)}
                        placeholder="Nome da certificação"
                      />
                    )}
                  </div>
                </div>

                {certification.certification_type === 'nr' && (
                  <div className="mb-3">
                    <Label htmlFor={`nr-ref-${index}`}>Referência da NR</Label>
                    <Input
                      id={`nr-ref-${index}`}
                      value={certification.nr_reference || ''}
                      onChange={(e) => updateCertification(index, 'nr_reference', e.target.value)}
                      placeholder="Ex: NR-35.3.1"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <Label htmlFor={`issuing-body-${index}`}>Órgão Emissor</Label>
                    <Input
                      id={`issuing-body-${index}`}
                      value={certification.issuing_body}
                      onChange={(e) => updateCertification(index, 'issuing_body', e.target.value)}
                      placeholder="Ex: MTE, FUNDACENTRO"
                    />
                  </div>

                  <div>
                    <Label htmlFor={`cert-status-${index}`}>Status</Label>
                    <select
                      id={`cert-status-${index}`}
                      className="w-full p-2 border rounded-md"
                      value={certification.status}
                      onChange={(e) => updateCertification(index, 'status', e.target.value)}
                    >
                      <option value="valid">Válida</option>
                      <option value="expired">Vencida</option>
                      <option value="suspended">Suspensa</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <Label htmlFor={`cert-issue-date-${index}`}>Data de Emissão</Label>
                    <Input
                      id={`cert-issue-date-${index}`}
                      type="date"
                      value={certification.issue_date}
                      onChange={(e) => updateCertification(index, 'issue_date', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor={`cert-expiry-date-${index}`}>Data de Vencimento</Label>
                    <Input
                      id={`cert-expiry-date-${index}`}
                      type="date"
                      value={certification.expiry_date}
                      onChange={(e) => updateCertification(index, 'expiry_date', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor={`cert-scope-${index}`}>Escopo da Certificação</Label>
                  <Input
                    id={`cert-scope-${index}`}
                    value={certification.scope}
                    onChange={(e) => updateCertification(index, 'scope', e.target.value)}
                    placeholder="Descrição do escopo de aplicação"
                  />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  );
};
