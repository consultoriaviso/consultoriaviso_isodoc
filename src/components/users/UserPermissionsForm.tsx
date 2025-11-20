
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveUserPermissions, getUserPermissions } from "@/services/users";
import { toast } from "sonner";
import { ModulePermission } from "@/types/auth";

// Definição de módulos disponíveis
const availableModules = [
  { key: "documents", name: "Documentos" },
  { key: "non_conformities", name: "Não Conformidades" },
  { key: "indicators", name: "Indicadores" },
  { key: "risks_opportunities", name: "Riscos e Oportunidades" },
  { key: "calibration", name: "Calibração" },
  { key: "competence", name: "Gestão de Competência" },
  { key: "suppliers", name: "Fornecedores" },
  { key: "management_review", name: "Análise Crítica" },
  { key: "audits", name: "Auditorias" },
  { key: "swot_analysis", name: "Análise SWOT" },
  { key: "maintenance", name: "Manutenção" },
  { key: "customer_satisfaction", name: "Satisfação de Cliente" },
  { key: "change_management", name: "Gestão de Mudanças" },
  { key: "operational_processes", name: "Processos Operacionais" },
  { key: "customer_requirements", name: "Requisitos do Cliente" },
  { key: "product_release", name: "Liberação de Produto" },
];

interface UserPermissionsFormProps {
  userId: string;
}

export function UserPermissionsForm({ userId }: UserPermissionsFormProps) {
  const [permissions, setPermissions] = useState<Record<string, ModulePermission>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  useEffect(() => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    
    const fetchPermissions = async () => {
      setIsLoading(true);
      try {
        const userPermissions = await getUserPermissions(userId);
        // Garantir que todos os módulos disponíveis tenham uma entrada de permissão
        const fullPermissions: Record<string, ModulePermission> = {};
        
        availableModules.forEach(module => {
          fullPermissions[module.key] = userPermissions[module.key] || {
            access: "none",
            roles: {
              elaborador: false,
              revisor: false,
              aprovador: false
            }
          };
        });
        
        setPermissions(fullPermissions);
      } catch (error) {
        console.error("Erro ao carregar permissões:", error);
        toast.error("Falha ao carregar permissões do usuário");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPermissions();
  }, [userId]);
  
  const handleAccessChange = (moduleKey: string, value: string) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        access: value as "none" | "view" | "edit"
      }
    }));
  };
  
  const handleRoleChange = (moduleKey: string, role: string, checked: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        roles: {
          ...prev[moduleKey].roles,
          [role]: checked
        }
      }
    }));
  };
  
  const handleSave = async () => {
    if (!userId) {
      toast.error("ID de usuário não encontrado");
      return;
    }
    
    setIsSaving(true);
    try {
      const result = await saveUserPermissions(userId, permissions);
      if (result.success) {
        toast.success("Permissões salvas com sucesso");
      } else {
        toast.error("Falha ao salvar permissões: " + (result.message || "Erro desconhecido"));
      }
    } catch (error: any) {
      console.error("Erro ao salvar permissões:", error);
      toast.error("Falha ao salvar permissões: " + (error.message || "Erro desconhecido"));
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-end mb-4">
        <Button 
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? "Salvando..." : "Salvar Permissões"}
        </Button>
      </div>
    
      {availableModules.map(module => {
        const modulePermission = permissions[module.key];
        
        return (
          <Card key={module.key} className="shadow-sm">
            <CardContent className="p-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium mb-2">{module.name}</h3>
                  
                  <div className="mb-2">
                    <label className="text-sm text-gray-600 block mb-1">Nível de Acesso</label>
                    <Select 
                      value={modulePermission?.access || "none"} 
                      onValueChange={(value) => handleAccessChange(module.key, value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o nível de acesso" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Sem acesso</SelectItem>
                        <SelectItem value="view">Visualização</SelectItem>
                        <SelectItem value="edit">Edição</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Papéis</h4>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input 
                        type="checkbox"
                        id={`${module.key}-elaborador`}
                        checked={modulePermission?.roles?.elaborador || false}
                        onChange={(e) => handleRoleChange(module.key, "elaborador", e.target.checked)}
                        className="mr-2 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        disabled={modulePermission?.access === "none"}
                      />
                      <label htmlFor={`${module.key}-elaborador`} className="text-sm">Elaborador</label>
                    </div>
                    
                    <div className="flex items-center">
                      <input 
                        type="checkbox"
                        id={`${module.key}-revisor`}
                        checked={modulePermission?.roles?.revisor || false}
                        onChange={(e) => handleRoleChange(module.key, "revisor", e.target.checked)}
                        className="mr-2 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        disabled={modulePermission?.access === "none"}
                      />
                      <label htmlFor={`${module.key}-revisor`} className="text-sm">Revisor</label>
                    </div>
                    
                  <div className="flex items-center">
                    <input 
                      type="checkbox"
                      id={`${module.key}-aprovador`}
                      checked={modulePermission?.roles?.aprovador || false}
                      onChange={(e) => handleRoleChange(module.key, "aprovador", e.target.checked)}
                      className="mr-2 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      disabled={modulePermission?.access === "none"}
                    />
                    <label htmlFor={`${module.key}-aprovador`} className="text-sm">Aprovador</label>
                  </div>

                  <div className="flex items-center">
                    <input 
                      type="checkbox"
                      id={`${module.key}-responsavel`}
                      checked={modulePermission?.roles?.responsavel || false}
                      onChange={(e) => handleRoleChange(module.key, "responsavel", e.target.checked)}
                      className="mr-2 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      disabled={modulePermission?.access === "none"}
                    />
                    <label htmlFor={`${module.key}-responsavel`} className="text-sm">Responsável</label>
                  </div>

                  <div className="flex items-center">
                    <input 
                      type="checkbox"
                      id={`${module.key}-seguidor`}
                      checked={modulePermission?.roles?.seguidor || false}
                      onChange={(e) => handleRoleChange(module.key, "seguidor", e.target.checked)}
                      className="mr-2 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      disabled={modulePermission?.access === "none"}
                    />
                    <label htmlFor={`${module.key}-seguidor`} className="text-sm">Seguidor</label>
                  </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
      
      <div className="flex justify-end mt-6">
        <Button 
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? "Salvando..." : "Salvar Permissões"}
        </Button>
      </div>
    </div>
  );
}
