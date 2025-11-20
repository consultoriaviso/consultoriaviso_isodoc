
import { supabase } from "@/integrations/supabase/client";

/**
 * Get current user IP address
 * @returns IP address as string
 */
export const getCurrentIp = async (): Promise<string> => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.error('Error getting IP address:', error);
    return '0.0.0.0';
  }
};

/**
 * Get current user agent string
 * @returns User agent string
 */
export const getUserAgent = (): string => {
  return navigator.userAgent;
};

/**
 * Check login attempts for a specific email and determine if the account is locked.
 * 
 * @param email - The email to check
 * @param lockoutMinutes - Number of minutes to lock the account after too many failed attempts
 * @returns Object with count of attempts and locked status
 */
export const checkLoginAttempts = async (
  email: string, 
  lockoutMinutes: number = 30
): Promise<{ count: number; locked: boolean }> => {
  try {
    // Create default result in case of error
    const defaultResult = { count: 0, locked: false };
    
    // Using the RPC function to check login attempts
    const { data, error } = await supabase.rpc(
      'check_login_attempts',
      {
        email_param: email,
        lockout_minutes: lockoutMinutes
      }
    );
    
    if (error) {
      console.error('Error checking login attempts:', error);
      return defaultResult;
    }
    
    // Return the result from the database function
    return data as { count: number; locked: boolean } || defaultResult;
  } catch (error) {
    console.error('Error checking login attempts:', error);
    return { count: 0, locked: false };
  }
};

/**
 * Log a login attempt for audit and security purposes.
 * 
 * @param email - The email that attempted to log in
 * @param successful - Whether the login was successful
 * @param ipAddress - The IP address of the request (optional)
 * @param userAgent - The user agent of the request (optional)
 */
export const logLoginAttempt = async (
  email: string,
  successful: boolean,
  ipAddress: string = '0.0.0.0',
  userAgent: string = 'Unknown'
): Promise<void> => {
  try {
    // Using the RPC function to log login attempts
    const { error } = await supabase.rpc(
      'log_login_attempt',
      {
        email_param: email,
        successful_param: successful,
        ip_address_param: ipAddress,
        user_agent_param: userAgent
      }
    );
    
    if (error) {
      console.error('Error logging login attempt:', error);
    }
  } catch (error) {
    console.error('Error logging login attempt:', error);
  }
};
