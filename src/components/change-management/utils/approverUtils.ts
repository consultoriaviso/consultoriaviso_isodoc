
import { SpecializedApprover } from "@/types/multi-standard-change";
import { ApproverConfig } from "../tabs/StandardsTab";

export const convertApproversToSpecialized = (approvers: ApproverConfig[]): SpecializedApprover[] => {
  return approvers.map(approver => ({
    id: `${approver.standard}-${approver.type}`,
    user_id: approver.type === 'internal' ? (approver.internal || '') : `external-${approver.standard}`,
    user_name: approver.type === 'internal' 
      ? approver.internal || 'Não selecionado'
      : approver.external?.name || 'Terceiro não definido',
    specialization: 'quality' as const,
    applicable_standards: [approver.standard],
    approved: false,
    approval_date: undefined,
    comments: undefined,
    // Store the original configuration in comments for reconstruction
    ...(approver.type === 'external' && {
      comments: JSON.stringify({
        type: 'external',
        external: approver.external
      })
    })
  }));
};

export const convertSpecializedToApprovers = (specializedApprovers: SpecializedApprover[]): ApproverConfig[] => {
  return specializedApprovers.map(approver => {
    const standard = approver.applicable_standards[0];
    
    // Check if this is an external approver
    if (approver.comments && approver.comments.startsWith('{')) {
      try {
        const config = JSON.parse(approver.comments);
        if (config.type === 'external') {
          return {
            standard,
            type: 'external',
            external: config.external
          };
        }
      } catch (e) {
        // Fall through to internal logic
      }
    }
    
    return {
      standard,
      type: 'internal',
      internal: approver.user_id.startsWith('external-') ? '' : approver.user_id
    };
  });
};
