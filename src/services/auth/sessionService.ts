
/**
 * Session management services
 */
import { supabase } from "@/integrations/supabase/client";
import { UserSession, ModulePermissions, LoginAttemptsResponse } from "@/types/auth";
import * as networkUtils from "./networkUtils";

export const createSession = async (
  userId: string,
  token: string
): Promise<string | null> => {
  try {
    const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
    const expiresAt = new Date(Date.now() + SESSION_DURATION).toISOString();
    
    console.log("Creating session for user:", userId);
    
    const { data, error } = await supabase.rpc('create_session', {
      user_id_param: userId,
      token_param: token,
      expires_at_param: expiresAt,
      ip_address_param: await networkUtils.getCurrentIp(),
      user_agent_param: networkUtils.getUserAgent()
    });
    
    if (error) {
      console.error('Error creating session:', error);
      return null;
    }
    
    console.log("Session created successfully");
    return token;
  } catch (error) {
    console.error('Error creating session:', error);
    return null;
  }
};

export const formatUserSession = (
  sessionId: string,
  userId: string,
  username: string,
  email: string,
  role: string,
  permissions: ModulePermissions,
  token: string,
  expiresAt: string,
  partnerId?: string,
  clientId?: string
): UserSession => {
  console.log(`Formatting user session - User: ${username}, Role: ${role}`);
  
  return {
    user_id: userId,
    username,
    email,
    role: role as any,
    permissions,
    partner_id: partnerId,
    client_id: clientId,
    token,
    expires_at: expiresAt
  };
};
