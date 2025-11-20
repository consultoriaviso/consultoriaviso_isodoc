
import { useEffect, useState } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { 
  ModulePermission, 
  ModulePermissions, 
  User 
} from "@/types/auth";
import { getUserPermissions, saveUserPermissions } from "@/services/users";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Save } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Módulos disponíveis no sistema
const availableModules = [
  { key: "documentos", name: "Documentos" },
  { key: "nc", name: "Não Conformidades" },
  { key: "riscos", name: "Riscos e Oportunidades" },
  { key: "indicadores", name: "Indicadores" },
  { key: "auditorias", name: "Auditorias" },
  { key: "competencias", name: "Competências" },
  { key: "calibracao", name: "Calibração" },
  { key: "fornecedores", name: "Fornecedores" },
  { key: "usuarios", name: "Usuários" },
];

interface UserPermissionsPanelProps {
  userId: string;
}

export function UserPermissionsPanel({ userId }: UserPermissionsPanelProps) {
  const [permissions, setPermissions] = useState<ModulePermissions>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Buscar permissões do usuário
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const userPermissions = await getUserPermissions(userId);
        setPermissions(userPermissions);
      } catch (error: any) {
        console.error("Erro ao carregar permissões:", error);
        setError(error.message || "Não foi possível carregar as permissões do usuário");
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      loadPermissions();
    }
  }, [userId]);

  // Atualizar permissão de acesso
  const handleAccessChange = (moduleKey: string, access: 'none' | 'view' | 'edit') => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey] || { roles: { elaborador: false, revisor: false, aprovador: false } },
        access
      }
    }));
  };

  // Atualizar permissão de função
  const handleRoleChange = (moduleKey: string, role: 'elaborador' | 'revisor' | 'aprovador' | 'responsavel', checked: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey] || { access: 'none' },
        roles: {
          ...prev[moduleKey]?.roles || { elaborador: false, revisor: false, aprovador: false, responsavel: false },
          [role]: checked
        }
      }
    }));
  };

  // Salvar as permissões
  const handleSavePermissions = async () => {
    try {
      setIsSaving(true);
      setError(null);
      const result = await saveUserPermissions(userId, permissions);
      
      if (result.success) {
        toast.success("Permissões salvas com sucesso");
      } else {
        throw new Error(result.message || "Erro ao salvar permissões");
      }
    } catch (error: any) {
      console.error("Erro ao salvar permissões:", error);
      setError(error.message || "Não foi possível salvar as permissões");
      toast.error("Erro ao salvar permissões");
    } finally {
      setIsSaving(false);
    }
  };

  // Renderizar componente de carregamento
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex justify-between items-center">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <div className="flex space-x-2">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-4 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Renderizar mensagem de erro
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Erro</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Permissões</CardTitle>
        <CardDescription>
          Configure as permissões e funções do usuário para cada módulo do sistema
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="permissions">
          <TabsList>
            <TabsTrigger value="permissions">Permissões de Módulos</TabsTrigger>
          </TabsList>
          
          <TabsContent value="permissions" className="mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Módulo</TableHead>
                  <TableHead>Acesso</TableHead>
                  <TableHead>Funções</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availableModules.map((module) => {
                  const modulePermission = permissions[module.key] || {
                    access: 'none',
                    roles: { elaborador: false, revisor: false, aprovador: false, responsavel: false }
                  };
                  
                  return (
                    <TableRow key={module.key}>
                      <TableCell className="font-medium">{module.name}</TableCell>
                      <TableCell>
                        <Select
                          value={modulePermission.access}
                          onValueChange={(value) => 
                            handleAccessChange(module.key, value as 'none' | 'view' | 'edit')
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Sem acesso</SelectItem>
                            <SelectItem value="view">Visualização</SelectItem>
                            <SelectItem value="edit">Edição</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Checkbox 
                              id={`${module.key}-elaborador`}
                              checked={modulePermission.roles.elaborador}
                              disabled={modulePermission.access === 'none'}
                              onCheckedChange={(checked) => 
                                handleRoleChange(module.key, 'elaborador', !!checked)
                              }
                            />
                            <label 
                              htmlFor={`${module.key}-elaborador`}
                              className="text-sm"
                            >
                              Elaborador
                            </label>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <Checkbox 
                              id={`${module.key}-revisor`}
                              checked={modulePermission.roles.revisor}
                              disabled={modulePermission.access === 'none'}
                              onCheckedChange={(checked) => 
                                handleRoleChange(module.key, 'revisor', !!checked)
                              }
                            />
                            <label 
                              htmlFor={`${module.key}-revisor`}
                              className="text-sm"
                            >
                              Revisor
                            </label>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <Checkbox 
                              id={`${module.key}-aprovador`}
                              checked={modulePermission.roles.aprovador}
                              disabled={modulePermission.access === 'none'}
                              onCheckedChange={(checked) => 
                                handleRoleChange(module.key, 'aprovador', !!checked)
                              }
                            />
                            <label 
                              htmlFor={`${module.key}-aprovador`}
                              className="text-sm"
                            >
                              Aprovador
                            </label>
                          </div>

                          <div className="flex items-center space-x-1">
                            <Checkbox 
                              id={`${module.key}-seguidor`}
                              checked={modulePermission.roles.seguidor || false}
                              disabled={modulePermission.access === 'none'}
                              onCheckedChange={(checked) => 
                                handleRoleChange(module.key, 'seguidor', !!checked)
                              }
                            />
                            <label 
                              htmlFor={`${module.key}-seguidor`}
                              className="text-sm"
                            >
                              Seguidor
                            </label>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Checkbox 
                              id={`${module.key}-responsavel`}
                              checked={modulePermission.roles.responsavel || false}
                              disabled={modulePermission.access === 'none'}
                              onCheckedChange={(checked) => 
                                handleRoleChange(module.key, 'responsavel', !!checked)
                              }
                            />
                            <label 
                              htmlFor={`${module.key}-responsavel`}
                              className="text-sm"
                            >
                              Responsável
                            </label>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button 
          onClick={handleSavePermissions} 
          disabled={isSaving}
        >
          {isSaving ? (
            <>Salvando...</>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Salvar Permissões
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
