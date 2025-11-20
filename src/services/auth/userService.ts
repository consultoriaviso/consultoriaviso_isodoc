
/**
 * User registration and management services
 */
import { supabase } from "@/integrations/supabase/client";
import { hashPassword } from "./passwordService";

export const registerUser = async (userData: {
  username: string;
  email: string;
  password: string;
  role: string;
}) => {
  try {
    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users_auth')
      .select('*')
      .eq('email', userData.email)
      .single();
      
    if (existingUser) {
      throw new Error('User with this email already exists');
    }
    
    // Hash the password
    const hashedPassword = await hashPassword(userData.password);
    
    // Create the new user
    const newUser = {
      username: userData.username,
      email: userData.email,
      password_hash: hashedPassword,
      password_salt: '',  // Salt is now included in the hash
      role: userData.role,
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('users_auth')
      .insert([newUser])
      .select();
      
    if (error) {
      throw new Error(error.message);
    }
    
    return { success: true, user: data[0] };
  } catch (error: any) {
    console.error('Error registering user:', error);
    throw error;
  }
};
