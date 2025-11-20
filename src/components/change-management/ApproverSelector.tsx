
import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ChangeStandard, SpecializedApprover } from "@/types/multi-standard-change";

interface ApproverConfig {
  standard: ChangeStandard;
  type: 'internal' | 'external';
  internal?: string;
  external?: {
    name: string;
    company: string;
    email: string;
  };
}

interface ApproverSelectorProps {
  standards: ChangeStandard[];
  availableApprovers: SpecializedApprover[];
  approvers: ApproverConfig[];
  onApproversChange: (approvers: ApproverConfig[]) => void;
  isReadOnly?: boolean;
}

export function ApproverSelector({
  standards,
  availableApprovers,
  approvers,
  onApproversChange,
  isReadOnly = false
}: ApproverSelectorProps) {
  const [expandedStandard, setExpandedStandard] = useState<ChangeStandard | null>(null);

  const getApproverConfig = (standard: ChangeStandard): ApproverConfig => {
    return approvers.find(a => a.standard === standard) || {
      standard,
      type: 'internal',
      internal: '',
      external: { name: '', company: '', email: '' }
    };
  };

  const updateApproverConfig = (standard: ChangeStandard, updates: Partial<ApproverConfig>) => {
    const updated = approvers.filter(a => a.standard !== standard);
    const current = getApproverConfig(standard);
    onApproversChange([...updated, { ...current, ...updates }]);
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  return (
    <div className="border rounded p-4">
      <h3 className="font-medium mb-4">Responsável pela Aprovação por Norma</h3>
      <div className="space-y-4">
        {standards.map(standard => {
          const config = getApproverConfig(standard);
          const internalApprovers = availableApprovers.filter(ap => 
            ap.applicable_standards.includes(standard)
          );

          return (
            <div key={standard} className="border rounded p-3">
              <div className="flex items-center justify-between mb-3">
                <Label className="font-medium">{standard}</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedStandard(
                    expandedStandard === standard ? null : standard
                  )}
                  disabled={isReadOnly}
                >
                  {expandedStandard === standard ? "Minimizar" : "Configurar"}
                </Button>
              </div>

              {expandedStandard === standard && (
                <div className="space-y-3">
                  <RadioGroup
                    value={config.type}
                    onValueChange={(value: 'internal' | 'external') =>
                      updateApproverConfig(standard, { type: value })
                    }
                    disabled={isReadOnly}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="internal" id={`internal-${standard}`} />
                      <Label htmlFor={`internal-${standard}`}>Usuário Interno</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="external" id={`external-${standard}`} />
                      <Label htmlFor={`external-${standard}`}>Terceiro Técnico</Label>
                    </div>
                  </RadioGroup>

                  {config.type === 'internal' && (
                    <Select
                      value={config.internal || "not_specified"}
                      onValueChange={(value) =>
                        updateApproverConfig(standard, {
                          internal: value === "not_specified" ? "" : value
                        })
                      }
                      disabled={isReadOnly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar usuário interno" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="not_specified">-- Selecionar --</SelectItem>
                        {internalApprovers.map(ap => (
                          <SelectItem key={ap.user_id} value={ap.user_id}>
                            {ap.user_name} ({ap.specialization})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {config.type === 'external' && (
                    <div className="space-y-2">
                      <Input
                        placeholder="Nome do técnico"
                        value={config.external?.name || ''}
                        onChange={(e) =>
                          updateApproverConfig(standard, {
                            external: {
                              ...config.external,
                              name: e.target.value,
                              company: config.external?.company || '',
                              email: config.external?.email || ''
                            }
                          })
                        }
                        readOnly={isReadOnly}
                      />
                      <Input
                        placeholder="Empresa"
                        value={config.external?.company || ''}
                        onChange={(e) =>
                          updateApproverConfig(standard, {
                            external: {
                              ...config.external,
                              name: config.external?.name || '',
                              company: e.target.value,
                              email: config.external?.email || ''
                            }
                          })
                        }
                        readOnly={isReadOnly}
                      />
                      <div className="space-y-1">
                        <Input
                          type="email"
                          placeholder="Email"
                          value={config.external?.email || ''}
                          onChange={(e) =>
                            updateApproverConfig(standard, {
                              external: {
                                ...config.external,
                                name: config.external?.name || '',
                                company: config.external?.company || '',
                                email: e.target.value
                              }
                            })
                          }
                          readOnly={isReadOnly}
                          className={
                            config.external?.email && !validateEmail(config.external.email)
                              ? "border-red-500"
                              : ""
                          }
                        />
                        {config.external?.email && !validateEmail(config.external.email) && (
                          <p className="text-sm text-red-500">Email inválido</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Mostrar resumo quando minimizado */}
              {expandedStandard !== standard && (
                <div className="text-sm text-muted-foreground">
                  {config.type === 'internal' ? (
                    config.internal ? (
                      `Interno: ${internalApprovers.find(a => a.user_id === config.internal)?.user_name || 'Usuário não encontrado'}`
                    ) : (
                      "Nenhum aprovador selecionado"
                    )
                  ) : (
                    config.external?.name ? (
                      `Terceiro: ${config.external.name} (${config.external.company})`
                    ) : (
                      "Dados do terceiro incompletos"
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
