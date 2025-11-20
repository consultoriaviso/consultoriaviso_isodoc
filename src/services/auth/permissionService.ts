
/**
 * User permissions service
 */
import { supabase } from "@/integrations/supabase/client";
import { ModulePermissions, ModulePermission } from "@/types/auth";
import { SupabaseClientWithFunctions } from "@/types/supabase-extensions";

const supabaseWithFn = supabase as unknown as SupabaseClientWithFunctions;

/**
 * Get permissions for a user
 * @param userId User ID
 * @returns Object with module permissions
 */
export const getUserPermissions = async (userId: string): Promise<ModulePermissions> => {
  try {
    console.log(`Getting permissions for user ${userId}`);
    
    const { data, error } = await supabaseWithFn.rpc('get_user_permissions', {
      user_id_param: userId
    });
    
    if (error) {
      console.error('Error getting user permissions:', error);
      return {};
    }
    
    // Convert RPC result to ModulePermissions format
    const permissions: ModulePermissions = {};
    
    if (Array.isArray(data)) {
      data.forEach(perm => {
        permissions[perm.module_key] = {
          access: perm.access as 'none' | 'view' | 'edit',
          roles: {
            elaborador: perm.elaborador,
            revisor: perm.revisor,
            aprovador: perm.aprovador
          }
        };
      });
    }
    
    return permissions;
  } catch (error) {
    console.error('Error getting user permissions:', error);
    return {};
  }
};

/**
 * Check if a user has permission for a module
 * @param permissions User's permissions
 * @param moduleKey Module key to check
 * @param requiredAccess Minimum access level required
 * @returns Whether user has required permission
 */
export const hasModulePermission = (
  permissions: ModulePermissions,
  moduleKey: string,
  requiredAccess: 'view' | 'edit'
): boolean => {
  const modulePerm = permissions[moduleKey];
  
  if (!modulePerm) {
    return false;
  }
  
  if (requiredAccess === 'view') {
    return modulePerm.access === 'view' || modulePerm.access === 'edit';
  } else {
    return modulePerm.access === 'edit';
  }
};

/**
 * Check if a user has a specific role for a module
 * @param permissions User's permissions
 * @param moduleKey Module key to check
 * @param roleName Role name to check
 * @returns Whether user has the role
 */
export const hasModuleRole = (
  permissions: ModulePermissions,
  moduleKey: string,
  roleName: 'elaborador' | 'revisor' | 'aprovador' | 'responsavel' | 'seguidor'
): boolean => {
  const modulePerm = permissions[moduleKey];
  
  if (!modulePerm || !modulePerm.roles) {
    return false;
  }
  
  return !!modulePerm.roles[roleName];
};
