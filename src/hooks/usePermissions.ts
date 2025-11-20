
import { useAuth } from "@/providers/AuthProvider";

export type AccessLevel = 'none' | 'view' | 'edit';

export const usePermissions = () => {
  const { session } = useAuth();
  const isMaster = session?.role === 'master';
  const isAdmin = session?.role === 'admin';
  const hasFullAccess = isMaster || isAdmin;

  // Verificar se tem acesso ao módulo
  const hasModuleAccess = (moduleKey: string, level: AccessLevel = 'view'): boolean => {
    // Master ou Admin tem acesso total a tudo
    if (hasFullAccess) return true;
    
    // Verificar permissões
    const permission = session?.permissions?.[moduleKey];
    if (!permission) return false;
    
    // Se precisar de edição, verificar se tem acesso de edição
    if (level === 'edit') {
      return permission.access === 'edit';
    }
    
    // Se precisar de visualização, aceitar tanto visualização quanto edição
    return permission.access === 'view' || permission.access === 'edit';
  };

  // Verificar se tem papel específico no módulo (elaborador, revisor, aprovador)
  const hasRole = (moduleKey: string, role: 'elaborador' | 'revisor' | 'aprovador'): boolean => {
    // Master ou Admin tem todos os papéis
    if (hasFullAccess) return true;
    
    // Verificar permissões
    const permission = session?.permissions?.[moduleKey];
    if (!permission || permission.access === 'none') return false;
    
    // Verificar o papel específico
    return !!permission.roles[role];
  };

  return {
    hasModuleAccess,
    hasRole,
    isMaster,
    isAdmin,
    hasFullAccess,
    session
  };
};
