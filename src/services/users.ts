import { supabase } from "@/integrations/supabase/client";
import { UserRole } from "@/types/auth";

export interface User {
  id: string;
  username: string;
  name?: string;
  email: string;
  role: UserRole;
  active: boolean;
  created_at?: string;
}

export const searchUsers = async (
  searchTerm: string = "",
  statusFilter: 'Active' | 'Inactive' | 'Todos' = 'Active',
  roleFilter: string | null = null
): Promise<User[]> => {
  try {
    const { data, error } = await (supabase as any).functions.invoke('admin-get-users');
    if (error) {
      console.error("Error searching users (admin-get-users):", error);
      return [];
    }
    let users: any[] = Array.isArray(data?.users) ? data.users : [];
    // Filter in memory
    users = users.filter(u => {
      const statusOk = statusFilter === 'Todos' ? true : (!!u.active === (statusFilter === 'Active'));
      const roleOk = roleFilter ? (u.role === roleFilter) : true;
      const q = (searchTerm || '').toLowerCase();
      const match = !q || (String(u.username||'').toLowerCase().includes(q)
        || String(u.email||'').toLowerCase().includes(q)
        || String(u.full_name||'').toLowerCase().includes(q));
      return statusOk && roleOk && match;
    });
    return users.map(user => ({
      id: user.id,
      username: user.username,
      name: user.full_name || user.username,
      email: user.email,
      role: user.role as any,
      active: !!user.active,
      created_at: user.created_at
    }));
  } catch (error) {
    console.error("Unexpected error searching users:", error);
    return [];
  }
};

export const getUserPermissions = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('user_permissions')
      .select('*')
      .eq('user_id', userId);
      
    if (error) {
      console.error("Error fetching user permissions:", error);
      return {};
    }
    
    const permissions: Record<string, any> = {};
    data.forEach(perm => {
      permissions[perm.module_key] = {
        access: perm.access,
        roles: {
          elaborador: perm.elaborador,
          revisor: perm.revisor,
          aprovador: perm.aprovador,
          responsavel: (perm as any).responsavel === true,
          seguidor: (perm as any).seguidor === true
        }
      };
    });
    
    return permissions;
  } catch (error) {
    console.error("Unexpected error fetching user permissions:", error);
    return {};
  }
};

export const saveUserPermissions = async (
  userId: string,
  permissions: Record<string, any>
) => {
  try {
    let hasResponsavelColumn = true;
    let hasSeguidorColumn = true;
    try {
      const test = await supabase.from('user_permissions').select('responsavel').limit(1);
      if (test.error) {
        hasResponsavelColumn = false;
      }
    } catch (_) {
      hasResponsavelColumn = false;
    }
    try {
      const test2 = await supabase.from('user_permissions').select('seguidor').limit(1);
      if (test2.error) {
        hasSeguidorColumn = false;
      }
    } catch (_) {
      hasSeguidorColumn = false;
    }
    const { error: deleteError } = await supabase
      .from('user_permissions')
      .delete()
      .eq('user_id', userId);
      
    if (deleteError) {
      console.error("Error deleting existing permissions:", deleteError);
      return { success: false, message: deleteError.message };
    }
    
    const permissionsToInsert = Object.entries(permissions).map(([moduleKey, perm]) => ({
      user_id: userId,
      module_key: moduleKey,
      access: perm.access,
      elaborador: perm.roles.elaborador,
      revisor: perm.roles.revisor,
      aprovador: perm.roles.aprovador,
      ...(hasResponsavelColumn ? { responsavel: !!perm.roles.responsavel } : {}),
      ...(hasSeguidorColumn ? { seguidor: !!perm.roles.seguidor } : {}),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
    
    if (permissionsToInsert.length > 0) {
      const { error: insertError } = await supabase
        .from('user_permissions')
        .insert(permissionsToInsert);
        
      if (insertError) {
        console.error("Error inserting new permissions:", insertError);
        return { success: false, message: insertError.message };
      }
    }
    
    return { success: true };
  } catch (error: any) {
    console.error("Unexpected error saving user permissions:", error);
    return { success: false, message: error.message || "An unexpected error occurred" };
  }
};

export const getUserSubstitutionHistory = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('email_substitutions')
      .select('*')
      .or(`previous_user_id.eq.${userId},new_user_id.eq.${userId}`)
      .order('substituted_at', { ascending: false });
      
    if (error) {
      console.error("Error fetching user substitution history:", error);
      return [];
    }
    
    return data || [];
  } catch (error) {
    console.error("Unexpected error fetching user substitution history:", error);
    return [];
  }
};

export const getUserById = async (userId: string): Promise<User | null> => {
  try {
    const { data, error } = await (supabase as any).functions.invoke('admin-get-user', { body: { id: userId } });
    if (error) {
      console.error("Error fetching user by ID (admin-get-user):", error);
      return null;
    }
    const u = data?.user;
    if (!u) return null;
    return {
      id: u.id,
      username: u.username,
      name: u.full_name || u.username,
      email: u.email,
      role: u.role as UserRole,
      active: !!u.active,
      created_at: u.created_at
    };
  } catch (error) {
    console.error("Unexpected error fetching user by ID:", error);
    return null;
  }
};

export const saveUser = async (userData: Partial<User>): Promise<{ success: boolean, message?: string, user?: User }> => {
  try {
    if (!userData.id) {
      return { success: false, message: "User ID is required for update" };
    }
    
    const updateData = {
      username: userData.username,
      full_name: userData.name,
      email: userData.email,
      role: userData.role,
      active: userData.active,
      updated_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('users_auth')
      .update(updateData)
      .eq('id', userData.id)
      .select()
      .single();
      
    if (error) {
      console.error("Error updating user:", error);
      return { success: false, message: error.message };
    }
    
    return { 
      success: true, 
      user: {
        id: data.id,
        username: data.username,
        name: data.full_name || data.username,
        email: data.email,
        role: data.role as UserRole,
        active: data.active,
        created_at: data.created_at
      }
    };
  } catch (error: any) {
    console.error("Unexpected error saving user:", error);
    return { success: false, message: error.message || "An unexpected error occurred" };
  }
};

export const toggleUserStatus = async (userId: string, active: boolean): Promise<{ success: boolean, message?: string, new_status?: boolean }> => {
  try {
    const { error } = await supabase
      .from('users_auth')
      .update({ active, updated_at: new Date().toISOString() })
      .eq('id', userId);
      
    if (error) {
      console.error("Error toggling user status:", error);
      return { success: false, message: error.message };
    }
    
    return { success: true, new_status: active };
  } catch (error: any) {
    console.error("Unexpected error toggling user status:", error);
    return { success: false, message: error.message || "An unexpected error occurred" };
  }
};

export const substituteUser = async (
  previousUserId: string,
  newUserId: string,
  reason: string
): Promise<{ success: boolean; message?: string }> => {
  try {
    const { data, error } = await (supabase as any).functions.invoke('user-substitute', {
      body: { previous_user_id: previousUserId, new_user_id: newUserId, reason },
    });
    if (error) {
      console.error('Error invoking user-substitute:', error);
      return { success: false, message: error.message };
    }
    if (!data?.success) {
      return { success: false, message: data?.error || 'Failed to substitute user' };
    }
    return { success: true };
  } catch (error: any) {
    console.error('Unexpected error substituting user:', error);
    return { success: false, message: error.message || 'An unexpected error occurred' };
  }
};

export interface ProfileWithEmail {
  id: string;
  name: string;
  email: string;
  role?: UserRole;
}
