
import React, { useState } from "react";
import { DocumentFormData } from "@/hooks/useDocumentForm";
import { useDocumentWizard } from "@/hooks/useDocumentWizard";
import { ProgressSteps } from "./form/wizard/ProgressSteps";
import { BasicInfoStep } from "./form/wizard/BasicInfoStep";
import { DocumentUploadStep } from "./form/wizard/DocumentUploadStep";
import { ResponsiblesStep } from "./form/wizard/ResponsiblesStep";
import { WizardNavigation } from "./form/wizard/WizardNavigation";

interface DocumentFormWizardProps {
  formData: DocumentFormData;
  setFormData: React.Dispatch<React.SetStateAction<DocumentFormData>>;
  documentCode: string;
  selectedFolderName?: string;
  selectedFolderSuffix?: string;
  departments: any[];
  references: any[];
  users: { id: string; username: string; role?: string }[];
  isLoadingDepartments: boolean;
  isLoadingReferences: boolean;
  isLoadingUsers: boolean;
  session: any;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export const DocumentFormWizard: React.FC<DocumentFormWizardProps> = ({
  formData,
  setFormData,
  documentCode,
  selectedFolderName,
  selectedFolderSuffix,
  departments,
  references,
  users,
  isLoadingDepartments,
  isLoadingReferences,
  isLoadingUsers,
  session,
  onSubmit,
  onCancel,
}) => {
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  
  const {
    currentStep,
    setCurrentStep,
    stepsCompleted,
    nextStep,
    prevStep,
    handleFileChange,
    reviewerUsers,
    approverUsers,
    handleReviewerToggle,
    handleApproverToggle
  } = useDocumentWizard(formData, setFormData, users);

  // Handle form submission
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep === 3 && stepsCompleted[3]) {
      onSubmit(e);
    } else {
      nextStep();
    }
  };

  // Guarantee that reviewers and approvers are always arrays
  const reviewers = Array.isArray(formData.reviewers) ? formData.reviewers : [];
  const approvers = Array.isArray(formData.approvers) ? formData.approvers : [];

  return (
    <div className="space-y-6">
      <ProgressSteps 
        currentStep={currentStep}
        stepsCompleted={stepsCompleted}
        onStepClick={setCurrentStep}
      />

      <div className="p-4 md:p-6 bg-white rounded-lg shadow-sm border overflow-y-auto max-h-[calc(100vh-250px)]">
        <form onSubmit={handleFormSubmit} className="space-y-6">
          {currentStep === 1 && (
            <BasicInfoStep 
              formData={formData}
              setFormData={setFormData}
              documentCode={documentCode}
              selectedFolderName={selectedFolderName}
              selectedFolderSuffix={selectedFolderSuffix}
              departments={departments}
              references={references}
              isLoadingDepartments={isLoadingDepartments}
              isLoadingReferences={isLoadingReferences}
              session={session}
            />
          )}

          {currentStep === 2 && (
            <DocumentUploadStep 
              file={formData.file}
              onFileChange={handleFileChange}
            />
          )}

          {currentStep === 3 && (
            <ResponsiblesStep 
              reviewers={reviewers}
              approvers={approvers}
              reviewerUsers={reviewerUsers}
              approverUsers={approverUsers}
              isLoadingUsers={isLoadingUsers}
              onReviewerToggle={handleReviewerToggle}
              onApproverToggle={handleApproverToggle}
              isCompleted={stepsCompleted[3]}
            />
          )}

          <WizardNavigation 
            currentStep={currentStep}
            isStepComplete={stepsCompleted[currentStep]}
            isLastStep={currentStep === 3}
            onPrevious={prevStep}
            onNext={nextStep}
            onCancel={onCancel}
            showCancelDialog={showCancelDialog}
            onShowCancelDialog={setShowCancelDialog}
          />
        </form>
      </div>
    </div>
  );
};
