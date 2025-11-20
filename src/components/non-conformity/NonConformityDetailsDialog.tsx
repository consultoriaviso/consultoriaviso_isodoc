import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useNonConformities } from "@/hooks/useNonConformities";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nonConformityId: string | null;
}

export const NonConformityDetailsDialog: React.FC<Props> = ({ open, onOpenChange, nonConformityId }) => {
  const { fetchNonConformityById, users } = useNonConformities();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      if (!nonConformityId) return;
      setLoading(true);
      try {
        const resp = await fetchNonConformityById(nonConformityId);
        setData(resp);
      } finally {
        setLoading(false);
      }
    };
    if (open && nonConformityId) load();
  }, [open, nonConformityId]);

  const nc = data?.nonConformity;
  const ua = (id?: string) => {
    if (!id) return "N/A";
    const byUser = (nc as any)?.created_by_user;
    if (byUser) return `${byUser.username} (${byUser.email})`;
    const u = (users || []).find((x: any) => x.id === id);
    return u ? `${u.username} (${u.email})` : id;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>{nc ? `${nc.code} - Detalhes da Não Conformidade` : 'Detalhes da Não Conformidade'}</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="py-8 text-center">Carregando...</div>
        ) : !nc ? (
          <div className="py-8 text-center">Registro não encontrado</div>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardTitle className="px-4 pt-4 pb-2">Identificação</CardTitle>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Título</Label>
                  <div>{nc.title}</div>
                </div>
                <div>
                  <Label>Criado por</Label>
                  <div>{ua(nc.created_by)}</div>
                </div>
                <div className="md:col-span-2">
                  <Label>Descrição</Label>
                  <div>{nc.description}</div>
                </div>
                <div>
                  <Label>Data de Ocorrência</Label>
                  <div>{format(new Date(nc.occurrence_date), 'dd/MM/yyyy', { locale: ptBR })}</div>
                </div>
                <div>
                  <Label>Data de Emissão</Label>
                  <div>{format(new Date(nc.emission_date), 'dd/MM/yyyy', { locale: ptBR })}</div>
                </div>
                <div>
                  <Label>Prazo</Label>
                  <div>{format(new Date(nc.due_date), 'dd/MM/yyyy', { locale: ptBR })}</div>
                </div>
                <div>
                  <Label>Origem</Label>
                  <div>{nc.origin_name}</div>
                </div>
                <div>
                  <Label>Área</Label>
                  <div>{nc.area}</div>
                </div>
                <div>
                  <Label>Tipo</Label>
                  <div>{nc.type}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardTitle className="px-4 pt-4 pb-2">Ação Imediata</CardTitle>
              <CardContent>
                <Label>Responsável</Label>
                <div>{ua(nc.immediate_action_responsible)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardTitle className="px-4 pt-4 pb-2">Análise de Causa</CardTitle>
              <CardContent>
                <Label>Responsável</Label>
                <div>{ua(nc.cause_analysis_responsible)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardTitle className="px-4 pt-4 pb-2">Ação Corretiva</CardTitle>
              <CardContent>
                <Label>Responsável</Label>
                <div>{ua(nc.corrective_action_responsible)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardTitle className="px-4 pt-4 pb-2">Eficácia</CardTitle>
              <CardContent>
                <Label>Responsável</Label>
                <div>{ua(nc.effectiveness_evaluation_responsible)}</div>
              </CardContent>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
