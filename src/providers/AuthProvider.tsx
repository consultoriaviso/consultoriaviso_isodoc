import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserSession } from '@/types/auth';
import { loginWithEmailPassword, verifySessionToken } from '@/services/auth';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  isLoading: boolean;
  isAuthenticated: boolean;
  session: UserSession | null;
  login: (email: string, password: string, rememberMe?: boolean, tenantId?: string) => Promise<{ success: boolean; message?: string; session?: UserSession }>;
  logout: () => Promise<void>;
  setSession: (session: UserSession) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);

  // Initialize auth state from localStorage
  useEffect(() => {
    const checkSession = async () => {
      try {
        console.log("Checking for existing session...");
        const token = localStorage.getItem('authToken');
        
        if (token) {
          console.log("Found token in localStorage, verifying...");
          const isValid = await verifySessionToken(token);
          
          if (isValid) {
            console.log("Token is valid, retrieving session data");
            const sessionData = localStorage.getItem('authSession');
            if (sessionData) {
              const parsedSession = JSON.parse(sessionData) as UserSession;
              console.log("Retrieved session from localStorage:", parsedSession);
              setSession(parsedSession);
              setIsAuthenticated(true);
            } else {
              console.log("Token exists but no session data found");
              localStorage.removeItem('authToken');
              setIsAuthenticated(false);
            }
          } else {
            console.log("Token is invalid, clearing session");
            localStorage.removeItem('authToken');
            localStorage.removeItem('authSession');
            setIsAuthenticated(false);
          }
        } else {
          console.log("No token found in localStorage");
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Error checking session:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();

    // Adicionar listener para mudanças de estado do Supabase Auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Supabase auth state changed:', event, session);
        
        if (event === 'PASSWORD_RECOVERY') {
          // Usuário clicou no link de reset de senha
          console.log('Password recovery detected');
          // Redirecionar para uma página de reset de senha
          window.location.href = '/auth/reset-password';
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Handle setting a session
  const handleSetSession = (newSession: UserSession) => {
    console.log("Setting new session:", newSession);
    setSession(newSession);
    setIsAuthenticated(true);
    
    // Store token and session in localStorage
    localStorage.setItem('authToken', newSession.token);
    localStorage.setItem('authSession', JSON.stringify(newSession));
  };

  // Mark first login timestamp on first session
  useEffect(() => {
    const markFirstLogin = async () => {
      try {
        if (!session) return;
        await supabase
          .from('users_auth')
          .update({ first_login_at: new Date().toISOString() })
          .eq('email', session.email)
          .is('first_login_at', null);
      } catch (e) {
        console.warn('Failed to mark first_login_at:', e);
      }
    };
    markFirstLogin();
  }, [session]);

  const handleLogin = async (email: string, password: string, rememberMe: boolean = false, tenantId?: string) => {
    try {
      const result = await loginWithEmailPassword(email, password, rememberMe, tenantId);
      
      if (result.success && result.session) {
        const newSession = result.session;
        handleSetSession(newSession);

        // Retornar session explicitamente para ser usada no redirecionamento
        return { success: true, session: newSession };
      }
      return { success: false, message: result.message || 'Login failed', session: null };
    } catch (error: any) {
      console.error('Error during login:', error);
      return { success: false, message: error.message || 'An error occurred during login', session: null };
    }
  };

  const handleLogout = async () => {
    console.log('Logging out...');
    // Clear auth state
    setSession(null);
    setIsAuthenticated(false);
    
    // Remove from localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('authSession');
    sessionStorage.removeItem('tenantId');
  };

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        isAuthenticated,
        session,
        login: handleLogin,
        logout: handleLogout,
        setSession: handleSetSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
