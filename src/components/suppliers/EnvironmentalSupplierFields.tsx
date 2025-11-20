
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, X, FileText, Leaf } from "lucide-react";
import { EnvironmentalLicense } from "@/types/multi-standard-supplier";

interface EnvironmentalSupplierFieldsProps {
  licenses: EnvironmentalLicense[];
  onChange: (licenses: EnvironmentalLicense[]) => void;
}

export const EnvironmentalSupplierFields: React.FC<EnvironmentalSupplierFieldsProps> = ({
  licenses,
  onChange
}) => {
  const addLicense = () => {
    const newLicense: EnvironmentalLicense = {
      id: Date.now().toString(),
      license_type: 'operation',
      license_number: '',
      issuing_agency: '',
      issue_date: '',
      expiry_date: '',
      conditions: [],
      status: 'valid'
    };
    onChange([...licenses, newLicense]);
  };

  const updateLicense = (index: number, field: keyof EnvironmentalLicense, value: any) => {
    const updatedLicenses = [...licenses];
    updatedLicenses[index] = { ...updatedLicenses[index], [field]: value };
    onChange(updatedLicenses);
  };

  const removeLicense = (index: number) => {
    onChange(licenses.filter((_, i) => i !== index));
  };

  const addCondition = (licenseIndex: number) => {
    const updatedLicenses = [...licenses];
    updatedLicenses[licenseIndex].conditions.push('');
    onChange(updatedLicenses);
  };

  const updateCondition = (licenseIndex: number, conditionIndex: number, value: string) => {
    const updatedLicenses = [...licenses];
    updatedLicenses[licenseIndex].conditions[conditionIndex] = value;
    onChange(updatedLicenses);
  };

  const removeCondition = (licenseIndex: number, conditionIndex: number) => {
    const updatedLicenses = [...licenses];
    updatedLicenses[licenseIndex].conditions.splice(conditionIndex, 1);
    onChange(updatedLicenses);
  };

  const getLicenseTypeColor = (type: string) => {
    switch (type) {
      case 'operation': return 'bg-green-100 text-green-800';
      case 'installation': return 'bg-blue-100 text-blue-800';
      case 'preliminary': return 'bg-yellow-100 text-yellow-800';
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

  return (
    <Card className="border-green-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Leaf className="h-4 w-4 text-green-600" />
            <h4 className="font-medium text-green-800">Licenças Ambientais (ISO 14001)</h4>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addLicense}
            className="border-green-300 text-green-700 hover:bg-green-50"
          >
            <Plus className="h-3 w-3 mr-1" />
            Adicionar Licença
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {licenses.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            <FileText className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>Nenhuma licença ambiental cadastrada</p>
            <p className="text-sm">Clique em "Adicionar Licença" para começar</p>
          </div>
        ) : (
          licenses.map((license, index) => (
            <Card key={license.id} className="border-gray-200">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Badge className={getLicenseTypeColor(license.license_type)}>
                      {license.license_type === 'operation' ? 'Operação' :
                       license.license_type === 'installation' ? 'Instalação' : 'Prévia'}
                    </Badge>
                    <Badge className={getStatusColor(license.status)}>
                      {license.status === 'valid' ? 'Válida' :
                       license.status === 'expired' ? 'Vencida' : 'Suspensa'}
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeLicense(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <Label htmlFor={`license-type-${index}`}>Tipo de Licença</Label>
                    <select
                      id={`license-type-${index}`}
                      className="w-full p-2 border rounded-md"
                      value={license.license_type}
                      onChange={(e) => updateLicense(index, 'license_type', e.target.value)}
                    >
                      <option value="operation">Licença de Operação</option>
                      <option value="installation">Licença de Instalação</option>
                      <option value="preliminary">Licença Prévia</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor={`license-number-${index}`}>Número da Licença</Label>
                    <Input
                      id={`license-number-${index}`}
                      value={license.license_number}
                      onChange={(e) => updateLicense(index, 'license_number', e.target.value)}
                      placeholder="Ex: LO-123/2024"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <Label htmlFor={`issuing-agency-${index}`}>Órgão Emissor</Label>
                    <Input
                      id={`issuing-agency-${index}`}
                      value={license.issuing_agency}
                      onChange={(e) => updateLicense(index, 'issuing_agency', e.target.value)}
                      placeholder="Ex: CETESB, IBAMA"
                    />
                  </div>

                  <div>
                    <Label htmlFor={`status-${index}`}>Status</Label>
                    <select
                      id={`status-${index}`}
                      className="w-full p-2 border rounded-md"
                      value={license.status}
                      onChange={(e) => updateLicense(index, 'status', e.target.value)}
                    >
                      <option value="valid">Válida</option>
                      <option value="expired">Vencida</option>
                      <option value="suspended">Suspensa</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <Label htmlFor={`issue-date-${index}`}>Data de Emissão</Label>
                    <Input
                      id={`issue-date-${index}`}
                      type="date"
                      value={license.issue_date}
                      onChange={(e) => updateLicense(index, 'issue_date', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor={`expiry-date-${index}`}>Data de Vencimento</Label>
                    <Input
                      id={`expiry-date-${index}`}
                      type="date"
                      value={license.expiry_date}
                      onChange={(e) => updateLicense(index, 'expiry_date', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Condicionantes da Licença</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addCondition(index)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Adicionar
                    </Button>
                  </div>
                  {license.conditions.map((condition, conditionIndex) => (
                    <div key={conditionIndex} className="flex items-center space-x-2">
                      <Input
                        value={condition}
                        onChange={(e) => updateCondition(index, conditionIndex, e.target.value)}
                        placeholder="Digite uma condicionante"
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCondition(index, conditionIndex)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  );
};
