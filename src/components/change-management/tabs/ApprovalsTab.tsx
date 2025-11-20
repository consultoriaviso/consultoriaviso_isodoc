
import { Badge } from "@/components/ui/badge";
import { ApproverConfig } from "./StandardsTab";

interface InternalUser {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  role: string;
}

interface ApprovalsTabProps {
  approvers: ApproverConfig[];
  internalUsers: InternalUser[];
}

export function ApprovalsTab({ approvers, internalUsers }: ApprovalsTabProps) {
  return (
    <div className="space-y-4 pt-4">
      <h3 className="font-medium">Status dos Aprovadores</h3>
      {approvers.length > 0 ? (
        <div className="space-y-2">
          {approvers.map(approver => (
            <div key={approver.standard} className="flex justify-between items-center p-3 border rounded">
              <div>
                <div className="font-medium">{approver.standard}</div>
                <div className="text-sm text-muted-foreground">
                  {approver.type === 'internal' 
                    ? `Interno: ${internalUsers.find(u => u.id === approver.internal)?.username || 'Não selecionado'}`
                    : `Terceiro: ${approver.external?.name || 'Não definido'} (${approver.external?.company || 'N/A'})`
                  }
                </div>
              </div>
              <Badge variant="outline">Pendente</Badge>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">Configure os aprovadores na aba "Normas".</p>
      )}
    </div>
  );
}
