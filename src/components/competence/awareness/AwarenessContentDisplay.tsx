
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { AwarenessContentStandard } from "@/types/competence";

interface AwarenessContentDisplayProps {
  contentStandards: AwarenessContentStandard[];
}

export function AwarenessContentDisplay({ contentStandards }: AwarenessContentDisplayProps) {
  if (!contentStandards.length) return null;

  return (
    <div className="space-y-2">
      <Label>Conteúdos da Norma</Label>
      <div className="bg-gray-50 p-3 rounded-md space-y-2">
        {contentStandards.map((content) => (
          <div key={content.id} className="flex items-start gap-2">
            <div className="flex-1">
              <div className="font-medium">{content.contentTitle}</div>
              <div className="text-sm text-gray-600">{content.contentDescription}</div>
              <div className="text-xs text-gray-500">
                Duração mínima: {content.minimumDurationHours}h | 
                Validade: {content.validityPeriodMonths} meses
              </div>
            </div>
            {content.isMandatory && (
              <Badge variant="secondary" className="text-xs">Obrigatório</Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
