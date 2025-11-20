
import React from "react";
import { AvatarSelector } from "@/components/documents/form/sections/AvatarSelector";

interface ResponsiblesStepProps {
  reviewers: string[];
  approvers: string[];
  reviewerUsers: { id: string; username: string; role?: string }[];
  approverUsers: { id: string; username: string; role?: string }[];
  isLoadingUsers: boolean;
  onReviewerToggle: (userId: string) => void;
  onApproverToggle: (userId: string) => void;
  isCompleted: boolean;
}

export const ResponsiblesStep: React.FC<ResponsiblesStepProps> = ({
  reviewers,
  approvers,
  reviewerUsers,
  approverUsers,
  isLoadingUsers,
  onReviewerToggle,
  onApproverToggle,
  isCompleted,
}) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <h3 className="text-lg font-medium">Responsáveis pelo Documento</h3>
      
      <div className="space-y-6">
        {/* Criador do documento */}
        <AvatarSelector
          title="Criador do documento"
          users={[]}
          selectedUsers={[]}
          onUserSelect={() => {}}
          currentUser={true}
          disabled={true}
        />
        
        {/* Revisores */}
        <AvatarSelector
          title="Revisores (selecione pelo menos um)"
          users={reviewerUsers}
          selectedUsers={reviewers}
          onUserSelect={onReviewerToggle}
          disabled={isLoadingUsers}
        />
        
        {/* Aprovadores */}
        <AvatarSelector
          title="Aprovadores (selecione pelo menos um)"
          users={approverUsers}
          selectedUsers={approvers}
          onUserSelect={onApproverToggle}
          disabled={isLoadingUsers}
        />
        
        {!isCompleted && (
          <div className="p-4 border rounded-md bg-amber-50 border-amber-200 text-amber-700">
            <p className="text-sm">Por favor, selecione pelo menos um revisor e um aprovador.</p>
          </div>
        )}
        
        <p className="text-sm text-muted-foreground">
          Os aprovadores só receberão notificação após a conclusão da revisão.
        </p>
      </div>
    </div>
  );
};
