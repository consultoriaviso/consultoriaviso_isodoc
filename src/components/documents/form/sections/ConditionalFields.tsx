
import React from "react";
import { ISOStandard, EnvironmentalFields, SafetyFields } from "@/types/multi-standard-documents";
import { EnvironmentalFieldsForm } from "./EnvironmentalFieldsForm";
import { SafetyFieldsForm } from "./SafetyFieldsForm";
import { ExternalDocumentControl } from "./ExternalDocumentControl";
import { SpecializedApproverSelector } from "./SpecializedApproverSelector";
import { TemplateSelector } from "./TemplateSelector";

interface ConditionalFieldsProps {
  selectedStandards: ISOStandard[];
  environmentalFields: EnvironmentalFields;
  safetyFields: SafetyFields;
  isExternalDocument: boolean;
  trainingRequired: boolean;
  legalRequirementRef?: string;
  validityDate?: string;
  sourceOrganization?: string;
  targetAudience: string[];
  documentCategory: string;
  documentType: string;
  selectedTemplate?: string;
  selectedSpecializedApprovers: string[];
  onEnvironmentalChange: (fields: EnvironmentalFields) => void;
  onSafetyChange: (fields: SafetyFields) => void;
  onExternalDocumentChange: (value: boolean) => void;
  onTrainingRequiredChange: (value: boolean) => void;
  onLegalRequirementChange: (value: string) => void;
  onValidityDateChange: (value: string) => void;
  onSourceOrganizationChange: (value: string) => void;
  onTargetAudienceChange: (value: string[]) => void;
  onTemplateChange: (templateId: string | undefined) => void;
  onTemplateContentLoad?: (templateContent: Record<string, any>) => void;
  onSpecializedApproversChange: (approvers: string[]) => void;
}

export const ConditionalFields: React.FC<ConditionalFieldsProps> = ({
  selectedStandards,
  environmentalFields,
  safetyFields,
  isExternalDocument,
  trainingRequired,
  legalRequirementRef,
  validityDate,
  sourceOrganization,
  targetAudience,
  documentCategory,
  documentType,
  selectedTemplate,
  selectedSpecializedApprovers,
  onEnvironmentalChange,
  onSafetyChange,
  onExternalDocumentChange,
  onTrainingRequiredChange,
  onLegalRequirementChange,
  onValidityDateChange,
  onSourceOrganizationChange,
  onTargetAudienceChange,
  onTemplateChange,
  onTemplateContentLoad,
  onSpecializedApproversChange
}) => {
  const hasEnvironmentalStandard = selectedStandards.includes('ISO_14001');
  const hasSafetyStandard = selectedStandards.includes('ISO_45001');

  return (
    <div className="space-y-6">
      {/* Template Selector */}
      {selectedStandards.length > 0 && documentCategory && documentType && (
        <TemplateSelector
          selectedStandards={selectedStandards}
          documentCategory={documentCategory}
          documentType={documentType}
          selectedTemplate={selectedTemplate}
          onTemplateChange={onTemplateChange}
          onTemplateContentLoad={onTemplateContentLoad}
        />
      )}

      {/* External Document Control */}
      <ExternalDocumentControl
        isExternalDocument={isExternalDocument}
        validityDate={validityDate}
        sourceOrganization={sourceOrganization}
        legalRequirementRef={legalRequirementRef}
        targetAudience={targetAudience}
        trainingRequired={trainingRequired}
        onExternalDocumentChange={onExternalDocumentChange}
        onValidityDateChange={onValidityDateChange}
        onSourceOrganizationChange={onSourceOrganizationChange}
        onLegalRequirementChange={onLegalRequirementChange}
        onTargetAudienceChange={onTargetAudienceChange}
        onTrainingRequiredChange={onTrainingRequiredChange}
      />

      {/* Environmental Fields (ISO 14001) */}
      {hasEnvironmentalStandard && (
        <EnvironmentalFieldsForm
          fields={environmentalFields}
          onChange={onEnvironmentalChange}
        />
      )}

      {/* Safety Fields (ISO 45001) */}
      {hasSafetyStandard && (
        <SafetyFieldsForm
          fields={safetyFields}
          onChange={onSafetyChange}
        />
      )}

      {/* Specialized Approvers */}
      {selectedStandards.length > 0 && (
        <SpecializedApproverSelector
          selectedStandards={selectedStandards}
          selectedApprovers={selectedSpecializedApprovers}
          onApproversChange={onSpecializedApproversChange}
        />
      )}
    </div>
  );
};
