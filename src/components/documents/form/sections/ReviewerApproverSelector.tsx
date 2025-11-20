
import React from "react";
import { Label } from "@/components/ui/label";
import { User } from "lucide-react";
import { MultiSelect as UIMultiSelect } from "@/components/ui/multi-select";
import { Avatar } from "@/components/ui/avatar";
import { AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface ReviewerApproverSelectorProps {
  reviewers: string[];
  onReviewersChange: (value: string[]) => void;
  approvers: string[];
  onApproversChange: (value: string[]) => void;
  reviewerOptions: { value: string; label: string }[];
  approverOptions: { value: string; label: string }[];
  isLoadingUsers: boolean;
}

export const ReviewerApproverSelector: React.FC<ReviewerApproverSelectorProps> = ({
  reviewers,
  onReviewersChange,
  approvers,
  onApproversChange,
  reviewerOptions,
  approverOptions,
  isLoadingUsers,
}) => {
  // Garantir que as opções e valores selecionados são arrays
  const safeReviewerOptions = Array.isArray(reviewerOptions) ? reviewerOptions : [];
  const safeApproverOptions = Array.isArray(approverOptions) ? approverOptions : [];
  const safeReviewers = Array.isArray(reviewers) ? reviewers : [];
  const safeApprovers = Array.isArray(approvers) ? approvers : [];

  console.log("ReviewerApproverSelector render:", {
    reviewerOptions: safeReviewerOptions,
    approverOptions: safeApproverOptions,
    reviewers: safeReviewers,
    approvers: safeApprovers
  });

  // Converter as opções para o formato compatível com o componente MultiSelect
  // O componente MultiSelect espera objetos com id e username
  const mappedReviewerOptions = safeReviewerOptions.map(option => ({
    id: option.value,
    username: option.label
  }));

  const mappedApproverOptions = safeApproverOptions.map(option => ({
    id: option.value,
    username: option.label
  }));

  // Se não tiver opções após carregar, mostrar uma mensagem
  const hasNoReviewerOptions = !isLoadingUsers && safeReviewerOptions.length === 0;
  const hasNoApproverOptions = !isLoadingUsers && safeApproverOptions.length === 0;

  return (
    <>
      <div className="space-y-2">
        <Label>Revisores</Label>
        {isLoadingUsers ? (
          <div className="flex items-center justify-center p-2 border rounded-md">
            <span className="text-sm">Carregando usuários...</span>
          </div>
        ) : hasNoReviewerOptions ? (
          <div className="flex items-center p-2 border rounded-md text-amber-600">
            <User className="mr-2 h-4 w-4" />
            <span className="text-sm">Não há usuários com permissão de revisor</span>
          </div>
        ) : (
          <UIMultiSelect
            options={mappedReviewerOptions}
            value={safeReviewers}
            onChange={(value) => {
              console.log("Novos revisores selecionados:", value);
              onReviewersChange(value);
            }}
            placeholder="Selecione os revisores"
          />
        )}
      </div>

      <div className="space-y-2">
        <Label>Aprovadores</Label>
        {isLoadingUsers ? (
          <div className="flex items-center justify-center p-2 border rounded-md">
            <span className="text-sm">Carregando usuários...</span>
          </div>
        ) : hasNoApproverOptions ? (
          <div className="flex items-center p-2 border rounded-md text-amber-600">
            <User className="mr-2 h-4 w-4" />
            <span className="text-sm">Não há usuários com permissão de aprovador</span>
          </div>
        ) : (
          <UIMultiSelect
            options={mappedApproverOptions}
            value={safeApprovers}
            onChange={(value) => {
              console.log("Novos aprovadores selecionados:", value);
              onApproversChange(value);
            }}
            placeholder="Selecione os aprovadores"
          />
        )}
        <p className="text-xs text-muted-foreground">
          Os aprovadores só receberão notificação após a conclusão da revisão
        </p>
      </div>
    </>
  );
};
