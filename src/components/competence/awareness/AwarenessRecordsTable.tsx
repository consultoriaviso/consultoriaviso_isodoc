
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, User, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { AwarenessRecord, Standard, AwarenessMethod, EvaluationResultAwareness } from "@/types/competence";

interface AwarenessRecordsTableProps {
  awarenessRecords: AwarenessRecord[];
}

export function AwarenessRecordsTable({ awarenessRecords }: AwarenessRecordsTableProps) {
  const getStandardName = (standard: Standard) => {
    switch (standard) {
      case 'ISO_9001': return 'ISO 9001 - Qualidade';
      case 'ISO_14001': return 'ISO 14001 - Ambiental';
      case 'ISO_45001': return 'ISO 45001 - SSO';
      default: return standard;
    }
  };

  const getMethodName = (method: AwarenessMethod) => {
    switch (method) {
      case 'presencial': return 'Presencial';
      case 'online': return 'Online';
      case 'material_entregue': return 'Material Entregue';
      default: return method;
    }
  };

  const getEvaluationResultColor = (result?: EvaluationResultAwareness) => {
    switch (result) {
      case 'aprovado': return 'bg-green-100 text-green-800';
      case 'reprovado': return 'bg-red-100 text-red-800';
      case 'nao_aplicavel': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEvaluationResultIcon = (result?: EvaluationResultAwareness) => {
    switch (result) {
      case 'aprovado': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'reprovado': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'nao_aplicavel': return <AlertTriangle className="h-4 w-4 text-gray-600" />;
      default: return null;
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
    <div className="bg-white rounded-md shadow overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Norma</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Método</TableHead>
            <TableHead>Responsável</TableHead>
            <TableHead>Duração</TableHead>
            <TableHead>Avaliação</TableHead>
            <TableHead>Validade</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {awarenessRecords.map((record) => (
            <TableRow key={record.id}>
              <TableCell>
                <Badge variant="outline">{getStandardName(record.standard)}</Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {record.awarenessDate.toLocaleDateString("pt-BR")}
                </div>
              </TableCell>
              <TableCell>{getMethodName(record.method)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4 text-gray-400" />
                  {record.conductedByName}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-gray-400" />
                  {record.durationHours}h
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {getEvaluationResultIcon(record.evaluationResult)}
                  <Badge variant="outline" className={getEvaluationResultColor(record.evaluationResult)}>
                    {record.evaluationResult === 'aprovado' ? 'Aprovado' :
                     record.evaluationResult === 'reprovado' ? 'Reprovado' :
                     'N/A'}
                  </Badge>
                  {record.evaluationScore && (
                    <span className="text-sm text-gray-500">({record.evaluationScore})</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {record.expiryDate ? (
                  <div className={`text-sm ${
                    isExpired(record.expiryDate) ? 'text-red-600' :
                    isExpiringSoon(record.expiryDate) ? 'text-amber-600' :
                    'text-gray-600'
                  }`}>
                    {record.expiryDate.toLocaleDateString("pt-BR")}
                  </div>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </TableCell>
              <TableCell>
                <Badge 
                  variant="outline" 
                  className={
                    !record.isValid ? 'bg-gray-100 text-gray-800' :
                    isExpired(record.expiryDate) ? 'bg-red-100 text-red-800' :
                    isExpiringSoon(record.expiryDate) ? 'bg-amber-100 text-amber-800' :
                    'bg-green-100 text-green-800'
                  }
                >
                  {!record.isValid ? 'Inválido' :
                   isExpired(record.expiryDate) ? 'Vencido' :
                   isExpiringSoon(record.expiryDate) ? 'Vencendo' :
                   'Válido'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
