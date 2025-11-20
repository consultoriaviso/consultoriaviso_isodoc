import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import { PasswordRecoveryForm } from "@/components/auth/PasswordRecoveryForm";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "@/hooks/use-toast";
import { LoaderIcon, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export function AuthLogin() {
  const { login, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState<"login" | "recovery">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [recoverySuccess, setRecoverySuccess] = useState(false);
  const [tenantId, setTenantId] = useState<string | null>(null);

  const navigate = useNavigate();

  // Capture tenant parameter from URL on component mount
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tenant = searchParams.get('tenant');
    if (tenant) {
      setTenantId(tenant);
      sessionStorage.setItem('tenantId', tenant);
      console.log('Tenant detected from URL:', tenant);
    } else {
      // Check sessionStorage as fallback
      const storedTenant = sessionStorage.getItem('tenantId');
      if (storedTenant) {
        setTenantId(storedTenant);
      }
    }
  }, [location.search]);

  // LOGIN HANDLER
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError(null);

    try {
      const response = await login(email, password, false, tenantId || undefined);
      if (response.success && response.session) {
        toast({
          title: "Bem-vindo de volta!",
        });
        setTimeout(() => {
          const session = response.session;
          // If user entered via a tenant link, force app context for that tenant
          if (tenantId) {
            navigate("/dashboard", { replace: true });
            return;
          }
          if (session.email === "consultoriaviso@gmail.com") {
            navigate("/admin", { replace: true });
          } else if (session.role === "partner") {
            navigate("/partner/dashboard", { replace: true });
          } else {
            navigate("/dashboard", { replace: true });
          }
        }, 100);
      } else {
        setLoginError(response.message || "Falha na autenticação");
      }
    } catch (error: any) {
      setLoginError(error.message || "Ocorreu um erro durante o login");
    } finally {
      setIsLoading(false);
    }
  };

  // PASSWORD RECOVERY HANDLER
  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError(null);
    setRecoverySuccess(false);

    try {
      const redirectTo = `${window.location.origin}/auth/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(recoveryEmail, {
        redirectTo,
      });
      if (error) {
        setLoginError("Erro ao enviar instruções de redefinição: " + error.message);
        setRecoverySuccess(false);
      } else {
        setLoginError(null);
        setRecoverySuccess(true);
        toast({
          title: "Instruções enviadas para seu e-mail!",
        });
      }
    } catch (err: any) {
      setLoginError(err.message || "Erro ao enviar instruções");
    } finally {
      setIsLoading(false);
    }
  };

  // Alternar para modo de recuperação de senha
  const switchToRecovery = () => {
    setMode("recovery");
    setLoginError(null);
    setRecoverySuccess(false);
  };

  // Voltar para tela de login
  const switchToLogin = () => {
    setMode("login");
    setLoginError(null);
    setRecoverySuccess(false);
  };

  // Gradiente de fundo moderno e card animado
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-blue-500 via-indigo-500 to-cyan-400 animate-fade-in">
      <div className="relative w-full max-w-md px-4">
        <div className="w-full p-8 md:p-10 rounded-2xl shadow-2xl bg-white/90 border border-primary/10 backdrop-blur-[2px] transition-all animate-scale-in">
          <div className="flex flex-col items-center mb-6">
            <img
              className="h-12 w-12 mb-2"
              src="/favicon.ico"
              alt="Logo"
            />
            <h2 className="text-2xl font-semibold text-primary mb-1">Entrar</h2>
            <p className="text-muted-foreground text-sm">
              Bem-vindo ao <span className="font-bold text-primary">ISODOC</span>
              {tenantId && (
                <span className="block mt-1 text-xs text-blue-600 font-medium">
                  Acessando: {tenantId}
                </span>
              )}
            </p>
          </div>

          {mode === "login" ? (
            <LoginForm
              email={email}
              password={password}
              isLoading={isLoading || isAuthLoading}
              loginError={loginError}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onSubmit={handleLogin}
              onRecoveryModeChange={switchToRecovery}
            />
          ) : (
            <div className="animate-fade-in">
              {recoverySuccess ? (
                <div className="flex flex-col items-center justify-center gap-4 py-8">
                  <MailCheck className="h-10 w-10 text-success mx-auto" />
                  <span className="text-success font-semibold text-lg text-center">
                    Verifique seu e-mail<br />para redefinir sua senha!
                  </span>
                  <button
                    className="mt-4 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-all"
                    onClick={switchToLogin}
                  >
                    Voltar para login
                  </button>
                </div>
              ) : (
                <PasswordRecoveryForm
                  email={recoveryEmail}
                  isLoading={isLoading}
                  loginError={loginError}
                  onEmailChange={setRecoveryEmail}
                  onSubmit={handleRecovery}
                  onBackToLogin={switchToLogin}
                />
              )}
            </div>
          )}
        </div>
        {/* Animação decorativa de fundo */}
        <div
          className="absolute -z-10 top-2 left-0 w-full h-full rounded-3xl
            bg-gradient-to-tr from-cyan-500 via-blue-400 to-primary blur-2xl opacity-30 animate-fade-in"
        />
      </div>
    </div>
  );
}
