
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ModulePermission, ModulePermissions } from "@/types/auth";
import { getUserPermissions, saveUserPermissions } from "@/services/users";

interface UserPermissionsProps {
  userId: string;
}

export const UserPermissions: React.FC<UserPermissionsProps> = ({ userId }) => {
  const [permissions, setPermissions] = useState<ModulePermissions>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPermissions();
  }, [userId]);

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const userPermissions = await getUserPermissions(userId);
      setPermissions(userPermissions);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      toast.error("Erro ao carregar permissões.");
    } finally {
      setLoading(false);
    }
  };

  const toggleAccess = (moduleKey: string) => {
    setPermissions(prev => {
      const currentAccess = prev[moduleKey]?.access || 'none';
      let newAccess: 'none' | 'view' | 'edit' = 'none';

      if (currentAccess === 'none') {
        newAccess = 'view';
      } else if (currentAccess === 'view') {
        newAccess = 'edit';
      }

      const updatedPermissions: ModulePermissions = {
        ...prev,
        [moduleKey]: {
          ...prev[moduleKey],
          access: newAccess,
          roles: {
            elaborador: prev[moduleKey]?.roles?.elaborador || false,
            revisor: prev[moduleKey]?.roles?.revisor || false,
            aprovador: prev[moduleKey]?.roles?.aprovador || false,
          }
        }
      };
      setHasChanges(true);
      return updatedPermissions;
    });
  };

  const toggleRole = (moduleKey: string, role: 'elaborador' | 'revisor' | 'aprovador' | 'responsavel') => {
    setPermissions(prev => {
      const updatedPermissions: ModulePermissions = {
        ...prev,
        [moduleKey]: {
          ...prev[moduleKey],
          access: prev[moduleKey]?.access || 'none',
          roles: {
            ...prev[moduleKey]?.roles,
            [role]: !prev[moduleKey]?.roles?.[role]
          }
        }
      };
      setHasChanges(true);
      return updatedPermissions;
    });
  };

  const savePermissions = async () => {
    setSaving(true);
    try {
      const success = await saveUserPermissions(userId, permissions);
      
      if (success) {
        toast.success("Permissões salvas com sucesso!");
        setHasChanges(false);
      } else {
        toast.error("Erro ao salvar permissões.");
      }
    } catch (error) {
      console.error("Error saving permissions:", error);
      toast.error("Ocorreu um erro ao salvar as permissões.");
    } finally {
      setSaving(false);
    }
  };

  const moduleList = [
    { key: 'analiseswot', name: 'Análise SWOT' },
    { key: 'riscos', name: 'Riscos/Oportunidade' },
    { key: 'indicadores', name: 'Indicadores' },
    { key: 'gestaoalteracoes', name: 'Gestão de Mudanças' },
    { key: 'competencias', name: 'Competência' },
    { key: 'calibracao', name: 'Calibração' },
    { key: 'manutencao', name: 'Manutenção' },
    { key: 'fornecedores', name: 'Fornecedores' },
    { key: 'documentos', name: 'Documentos' },
    { key: 'processosoperacionais', name: 'Processos Operacionais' },
    { key: 'requisitosclientes', name: 'Requisitos de Cliente' },
    { key: 'liberacaoprodutos', name: 'Liberação de Produtos' },
    { key: 'satisfacaoclientes', name: 'Pesquisa Satisfação' },
    { key: 'auditorias', name: 'Auditorias' },
    { key: 'revisaodirecao', name: 'Análise pela Direção' },
    { key: 'naoconformidades', name: 'Não Conformidades' },
    { key: 'users', name: 'Usuários e Permissões' },
    { key: 'settings', name: 'Configurações' }
  ];

  if (loading) {
    return <p>Carregando permissões...</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Permissões de Acesso</CardTitle>
        <CardDescription>
          Gerencie as permissões de acesso aos módulos do sistema.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {moduleList.map(module => (
          <div key={module.key} className="border rounded-md p-4 space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={`access-${module.key}`}>{module.name}</Label>
              <Switch
                id={`access-${module.key}`}
                checked={permissions[module.key]?.access === 'view' || permissions[module.key]?.access === 'edit'}
                onCheckedChange={() => toggleAccess(module.key)}
              />
            </div>

            {permissions[module.key]?.access === 'view' || permissions[module.key]?.access === 'edit' ? (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                <div>
                  <Label htmlFor={`elaborador-${module.key}`}>Elaborador</Label>
                  <Switch
                    id={`elaborador-${module.key}`}
                    checked={permissions[module.key]?.roles?.elaborador || false}
                    onCheckedChange={() => toggleRole(module.key, 'elaborador')}
                  />
                </div>
                <div>
                  <Label htmlFor={`seguidor-${module.key}`}>Seguidor</Label>
                  <Switch
                    id={`seguidor-${module.key}`}
                    checked={permissions[module.key]?.roles?.seguidor || false}
                    onCheckedChange={() => toggleRole(module.key, 'seguidor')}
                  />
                </div>
                <div>
                  <Label htmlFor={`revisor-${module.key}`}>Revisor</Label>
                  <Switch
                    id={`revisor-${module.key}`}
                    checked={permissions[module.key]?.roles?.revisor || false}
                    onCheckedChange={() => toggleRole(module.key, 'revisor')}
                  />
                </div>
                <div>
                  <Label htmlFor={`aprovador-${module.key}`}>Aprovador</Label>
                  <Switch
                    id={`aprovador-${module.key}`}
                    checked={permissions[module.key]?.roles?.aprovador || false}
                    onCheckedChange={() => toggleRole(module.key, 'aprovador')}
                  />
                </div>
                <div>
                  <Label htmlFor={`responsavel-${module.key}`}>Responsável</Label>
                  <Switch
                    id={`responsavel-${module.key}`}
                    checked={permissions[module.key]?.roles?.responsavel || false}
                    onCheckedChange={() => toggleRole(module.key, 'responsavel')}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Acesso desabilitado.</p>
            )}
          </div>
        ))}

        <Button onClick={savePermissions} disabled={!hasChanges || saving}>
          {saving ? "Salvando..." : "Salvar Permissões"}
        </Button>
      </CardContent>
    </Card>
  );
};
