import { useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { AuthLogin } from "./auth/AuthLogin";
import { AuthSignup } from "./auth/AuthSignup";
import { AuthPasswordReset } from "./auth/AuthPasswordReset";
import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isAuthenticated && session) {
      console.log("User already has a session, redirecting from Auth.tsx...", session);
      
      if (session.email === "consultoriaviso@gmail.com") {
        navigate("/admin", { replace: true });
      } else if (session.role === "partner") {
        navigate("/partner/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [session, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between p-6 border-b">
        <div className="flex items-center space-x-2" onClick={() => navigate("/")}>
          <Logo />
          <h1 className="text-2xl font-bold text-primary cursor-pointer">ISODOC</h1>
        </div>
        
        <Button 
          variant="outline" 
          onClick={() => navigate("/")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Home
        </Button>
      </header>

      <main className="flex flex-1 items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md">
          <Routes>
            <Route index element={<AuthLogin />} />
            <Route path="cadastro" element={<AuthSignup />} />
            <Route path="reset-password" element={<AuthPasswordReset />} />
          </Routes>
        </div>
      </main>

      <footer className="p-6 text-center text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} ISODOC. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

export default Auth;