
import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ISOStandard, SpecializedApprover } from "@/types/multi-standard-documents";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SpecializedApproverSelectorProps {
  selectedStandards: ISOStandard[];
  selectedApprovers: string[];
  onApproversChange: (approvers: string[]) => void;
}

const SPECIALIZATION_COLORS = {
  environmental: 'bg-green-100 text-green-800',
  safety: 'bg-orange-100 text-orange-800',
  quality: 'bg-blue-100 text-blue-800',
  sesmt: 'bg-purple-100 text-purple-800',
  legal: 'bg-gray-100 text-gray-800'
};

const SPECIALIZATION_LABELS = {
  environmental: 'Ambiental',
  safety: 'Segurança',
  quality: 'Qualidade',
  sesmt: 'SESMT',
  legal: 'Jurídico'
};

export const SpecializedApproverSelector: React.FC<SpecializedApproverSelectorProps> = ({
  selectedStandards,
  selectedApprovers,
  onApproversChange
}) => {
  const [approvers, setApprovers] = useState<SpecializedApprover[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedStandards.length > 0) {
      fetchSpecializedApprovers();
    }
  }, [selectedStandards]);

  const fetchSpecializedApprovers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        .from('specialized_document_approvers')
        .select('*')
        .eq('is_active', true)
        .order('specialization, user_name');

      if (error) {
        console.error("Erro ao carregar aprovadores especializados:", error);
        setError("Erro ao carregar aprovadores especializados");
        setApprovers([]);
      } else {
        // Filter approvers based on selected standards
        const filteredApprovers = (data || []).filter(approver => 
          approver.applicable_standards.some(standard => 
            selectedStandards.includes(standard as ISOStandard)
          )
        );
        
        const mappedApprovers: SpecializedApprover[] = filteredApprovers.map(item => ({
          id: item.id,
          user_id: item.user_id,
          user_name: item.user_name,
          specialization: item.specialization as 'environmental' | 'safety' | 'quality' | 'sesmt' | 'legal',
          applicable_standards: item.applicable_standards as ISOStandard[],
          department: item.department || undefined,
          is_active: item.is_active,
          created_at: item.created_at
        }));
        
        setApprovers(mappedApprovers);
      }
    } catch (error) {
      console.error("Erro ao buscar aprovadores:", error);
      setError("Erro de conexão ao carregar aprovadores");
      setApprovers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApproverToggle = (approverId: string, checked: boolean) => {
    if (checked) {
      onApproversChange([...selectedApprovers, approverId]);
    } else {
      onApproversChange(selectedApprovers.filter(id => id !== approverId));
    }
  };

  const groupedApprovers = approvers.reduce((acc, approver) => {
    const spec = approver.specialization;
    if (!acc[spec]) {
      acc[spec] = [];
    }
    acc[spec].push(approver);
    return acc;
  }, {} as Record<string, SpecializedApprover[]>);

  if (selectedStandards.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        Selecione pelo menos uma norma para ver os aprovadores especializados
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Label className="text-sm font-medium">Aprovadores Especializados</Label>
      
      {loading && (
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Carregando aprovadores...</span>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!loading && !error && Object.keys(groupedApprovers).length === 0 && (
        <div className="text-sm text-gray-500">
          Nenhum aprovador especializado disponível para as normas selecionadas
        </div>
      )}

      {!loading && !error && Object.keys(groupedApprovers).map(specialization => (
        <Card key={specialization} className="p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Badge className={SPECIALIZATION_COLORS[specialization as keyof typeof SPECIALIZATION_COLORS]}>
              {SPECIALIZATION_LABELS[specialization as keyof typeof SPECIALIZATION_LABELS]}
            </Badge>
            <span className="text-sm text-gray-600">
              ({groupedApprovers[specialization].length} disponível{groupedApprovers[specialization].length !== 1 ? 'is' : ''})
            </span>
          </div>
          
          <div className="space-y-2">
            {groupedApprovers[specialization].map(approver => (
              <div key={approver.id} className="flex items-center space-x-3">
                <Checkbox
                  id={`approver-${approver.id}`}
                  checked={selectedApprovers.includes(approver.user_id)}
                  onCheckedChange={(checked) => 
                    handleApproverToggle(approver.user_id, checked as boolean)
                  }
                />
                <label
                  htmlFor={`approver-${approver.id}`}
                  className="flex-1 cursor-pointer text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{approver.user_name}</span>
                    {approver.department && (
                      <span className="text-xs text-gray-500">{approver.department}</span>
                    )}
                  </div>
                  <div className="flex space-x-1 mt-1">
                    {approver.applicable_standards.map(standard => (
                      <Badge key={standard} variant="outline" className="text-xs">
                        {standard.replace('_', ' ')}
                      </Badge>
                    ))}
                  </div>
                </label>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
};
