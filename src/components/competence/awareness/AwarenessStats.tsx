
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AwarenessRecord, Standard } from "@/types/competence";

interface AwarenessStatsProps {
  awarenessRecords: AwarenessRecord[];
}

export function AwarenessStats({ awarenessRecords }: AwarenessStatsProps) {
  const getStandardName = (standard: Standard) => {
    switch (standard) {
      case 'ISO_9001': return 'ISO 9001 - Qualidade';
      case 'ISO_14001': return 'ISO 14001 - Ambiental';
      case 'ISO_45001': return 'ISO 45001 - SSO';
      default: return standard;
    }
  };

  const isExpired = (expiryDate?: Date) => {
    if (!expiryDate) return false;
    return expiryDate < new Date();
  };

  const isExpiringSoon = (expiryDate?: Date) => {
    if (!expiryDate) return false;
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return expiryDate <= thirtyDaysFromNow && expiryDate > now;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {(['ISO_9001', 'ISO_14001', 'ISO_45001'] as Standard[]).map((standard) => {
        const records = awarenessRecords?.filter(r => r.standard === standard) || [];
        const validRecords = records.filter(r => r.isValid && !isExpired(r.expiryDate));
        const expiredRecords = records.filter(r => isExpired(r.expiryDate));
        const expiringSoonRecords = records.filter(r => isExpiringSoon(r.expiryDate));

        return (
          <Card key={standard}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{getStandardName(standard)}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Total de registros:</span>
                  <span className="font-medium">{records.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Válidos:</span>
                  <span className="font-medium text-green-600">{validRecords.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Vencendo (30 dias):</span>
                  <span className="font-medium text-amber-600">{expiringSoonRecords.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Vencidos:</span>
                  <span className="font-medium text-red-600">{expiredRecords.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
