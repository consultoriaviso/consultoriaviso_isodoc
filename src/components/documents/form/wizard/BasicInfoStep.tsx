
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DocumentFormData } from "@/hooks/useDocumentForm";
import { StandardSelector } from "../sections/StandardSelector";
import { ConditionalFields } from "../sections/ConditionalFields";
import { DOCUMENT_CATEGORIES_BY_STANDARD, DOCUMENT_TYPES_BY_CATEGORY, ISOStandard } from "@/types/multi-standard-documents";

interface BasicInfoStepProps {
  formData: DocumentFormData;
  setFormData: React.Dispatch<React.SetStateAction<DocumentFormData>>;
  documentCode: string;
  selectedFolderName?: string;
  selectedFolderSuffix?: string;
  departments: any[];
  references: any[];
  isLoadingDepartments: boolean;
  isLoadingReferences: boolean;
  session: any;
}

export const BasicInfoStep: React.FC<BasicInfoStepProps> = ({
  formData,
  setFormData,
  documentCode,
  selectedFolderName,
  selectedFolderSuffix,
  departments,
  references,
  isLoadingDepartments,
  isLoadingReferences,
  session,
}) => {
  const availableCategories = formData.applicable_standards.length > 0 
    ? formData.applicable_standards.flatMap(standard => DOCUMENT_CATEGORIES_BY_STANDARD[standard] || [])
    : [];

  const availableTypes = formData.document_category 
    ? DOCUMENT_TYPES_BY_CATEGORY[formData.document_category]?.filter(type => 
        type.standards.some(standard => formData.applicable_standards.includes(standard))
      ) || []
    : [];

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Informações Básicas</h3>
          {selectedFolderName && (
            <Badge variant="outline" className="text-sm">
              Pasta: {selectedFolderName}
            </Badge>
          )}
        </div>

        {/* Seletor de Normas */}
        <StandardSelector
          selectedStandards={formData.applicable_standards}
          onStandardChange={(standards) => 
            setFormData(prev => ({ 
              ...prev, 
              applicable_standards: standards,
              // Reset category and type when standards change
              document_category: '',
              document_type_specific: '',
              // Reset specialized fields
              environmental_fields: {},
              safety_fields: {}
            }))
          }
        />

        {/* Nome do Documento */}
        <div className="space-y-2">
          <Label htmlFor="document-name">Nome do Documento *</Label>
          <Input
            id="document-name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Digite o nome do documento"
            required
          />
        </div>

        {/* Código/Referência */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="document-code">Código do Documento</Label>
            <Input
              id="document-code"
              value={documentCode}
              disabled
              className="bg-gray-50"
            />
            <p className="text-xs text-gray-500">Gerado automaticamente</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="document-reference">Referência Manual</Label>
            <Select
              value={formData.reference}
              onValueChange={(value) => setFormData(prev => ({ ...prev, reference: value }))}
              disabled={isLoadingReferences}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma referência" />
              </SelectTrigger>
              <SelectContent>
                {references.map((ref) => (
                  <SelectItem key={ref.id} value={ref.reference}>
                    {ref.group_name} ({ref.reference})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Categoria e Tipo */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="document-category">Categoria *</Label>
            <Select
              value={formData.document_category}
              onValueChange={(value) => setFormData(prev => ({ 
                ...prev, 
                document_category: value,
                document_type_specific: '' // Reset type when category changes
              }))}
              disabled={formData.applicable_standards.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                {availableCategories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="document-type">Tipo de Documento *</Label>
            <Select
              value={formData.document_type_specific}
              onValueChange={(value) => setFormData(prev => ({ ...prev, document_type_specific: value }))}
              disabled={!formData.document_category}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {availableTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Departamento */}
        <div className="space-y-2">
          <Label htmlFor="department">Departamento Responsável *</Label>
          <Select
            value={formData.department}
            onValueChange={(value) => setFormData(prev => ({ ...prev, department: value }))}
            disabled={isLoadingDepartments}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o departamento" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.name}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Campos Condicionais - Agora com os novos componentes */}
        <ConditionalFields
          selectedStandards={formData.applicable_standards}
          environmentalFields={formData.environmental_fields}
          safetyFields={formData.safety_fields}
          isExternalDocument={formData.is_external_document}
          trainingRequired={formData.training_required}
          legalRequirementRef={formData.legal_requirement_ref}
          validityDate={formData.validity_date}
          sourceOrganization={formData.source_organization}
          targetAudience={formData.target_audience}
          documentCategory={formData.document_category}
          documentType={formData.document_type_specific}
          selectedTemplate={formData.template_id}
          selectedSpecializedApprovers={formData.specialized_approvers || []}
          onEnvironmentalChange={(fields) => 
            setFormData(prev => ({ ...prev, environmental_fields: fields }))
          }
          onSafetyChange={(fields) => 
            setFormData(prev => ({ ...prev, safety_fields: fields }))
          }
          onExternalDocumentChange={(value) => 
            setFormData(prev => ({ ...prev, is_external_document: value }))
          }
          onTrainingRequiredChange={(value) => 
            setFormData(prev => ({ ...prev, training_required: value }))
          }
          onLegalRequirementChange={(value) => 
            setFormData(prev => ({ ...prev, legal_requirement_ref: value }))
          }
          onValidityDateChange={(value) => 
            setFormData(prev => ({ ...prev, validity_date: value }))
          }
          onSourceOrganizationChange={(value) => 
            setFormData(prev => ({ ...prev, source_organization: value }))
          }
          onTargetAudienceChange={(value) => 
            setFormData(prev => ({ ...prev, target_audience: value }))
          }
          onTemplateChange={(templateId) => 
            setFormData(prev => ({ ...prev, template_id: templateId }))
          }
          onTemplateContentLoad={(templateContent) => {
            // Handle template content loading if needed
            console.log("Template content loaded:", templateContent);
          }}
          onSpecializedApproversChange={(approvers) => 
            setFormData(prev => ({ ...prev, specialized_approvers: approvers }))
          }
        />
      </div>
    </div>
  );
};
