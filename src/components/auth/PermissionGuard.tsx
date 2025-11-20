
import React from 'react';
import { usePermissions, AccessLevel } from '@/hooks/usePermissions';

interface PermissionGuardProps {
  moduleKey: string;
  level?: AccessLevel;
  role?: 'elaborador' | 'revisor' | 'aprovador';
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  moduleKey,
  level = 'view',
  role,
  fallback = null,
  children
}) => {
  const { hasModuleAccess, hasRole } = usePermissions();
  
  // Verificar acesso ao módulo
  const hasAccess = hasModuleAccess(moduleKey, level);
  
  // Se precisar verificar um papel específico
  const hasSpecificRole = role ? hasRole(moduleKey, role) : true;
  
  // Renderizar o conteúdo somente se tiver acesso
  if (hasAccess && hasSpecificRole) {
    return <>{children}</>;
  }
  
  // Caso contrário, renderizar o fallback (ou nada)
  return <>{fallback}</>;
};
