
import React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { usePermissions, AccessLevel } from '@/hooks/usePermissions';
import { toast } from 'sonner';

interface PermissionButtonProps extends ButtonProps {
  moduleKey: string;
  level?: AccessLevel;
  role?: 'elaborador' | 'revisor' | 'aprovador';
  showToast?: boolean;
}

export const PermissionButton: React.FC<PermissionButtonProps> = ({
  moduleKey,
  level = 'edit',
  role,
  showToast = true,
  onClick,
  children,
  ...props
}) => {
  const { hasModuleAccess, hasRole } = usePermissions();
  
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Verificar permissões
    const hasAccess = hasModuleAccess(moduleKey, level);
    const hasSpecificRole = role ? hasRole(moduleKey, role) : true;
    
    if (!hasAccess || !hasSpecificRole) {
      if (showToast) {
        toast.error("Você não tem permissão para realizar esta ação.");
      }
      return;
    }
    
    // Se tiver permissão, chamar o handler original
    if (onClick) {
      onClick(e);
    }
  };
  
  // Desabilitar o botão se não tiver permissão
  const isDisabled = props.disabled || 
    (!hasModuleAccess(moduleKey, level) || 
    (role && !hasRole(moduleKey, role)));
  
  return (
    <Button
      {...props}
      disabled={isDisabled}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
};
