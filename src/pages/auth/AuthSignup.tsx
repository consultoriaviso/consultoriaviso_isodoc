
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export function AuthSignup() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email: urlEmail, trialMode } = location.state || {};

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: urlEmail || "",
    password: "",
    confirmPassword: "",
    companyName: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword || !formData.companyName) {
      toast.error("Por favor, preencha todos os campos");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("As senhas não conferem");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setIsLoading(true);

    try {
      // Register user with Supabase
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            company: formData.companyName,
            trial_started_at: new Date().toISOString(),
            trial_end_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days
            is_trial: true,
          },
        },
      });

      if (error) {
        throw error;
      }

      toast.success("Conta criada com sucesso! Verifique seu email para confirmar o cadastro.");
      navigate("/auth", { state: { email: formData.email } });
    } catch (error: any) {
      console.error("Signup error:", error);
      toast.error(error.message || "Ocorreu um erro durante o cadastro");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-[350px]">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl">Cadastro</CardTitle>
        <CardDescription>
          {trialMode 
            ? "Crie sua conta para iniciar seu período de teste gratuito de 14 dias" 
            : "Crie sua conta para acessar a plataforma"}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSignup}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              placeholder="Seu nome completo"
              value={formData.name}
              onChange={handleInputChange}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="companyName">Nome da Empresa</Label>
            <Input
              id="companyName"
              placeholder="Nome da sua empresa"
              value={formData.companyName}
              onChange={handleInputChange}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="exemplo@email.com"
              value={formData.email}
              onChange={handleInputChange}
              disabled={isLoading || !!urlEmail}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col">
          <Button className="w-full" type="submit" disabled={isLoading}>
            {isLoading ? "Criando conta..." : (trialMode ? "Iniciar Teste Grátis" : "Criar Conta")}
          </Button>
          <div className="mt-4 text-center text-sm">
            Já tem uma conta?{" "}
            <Button
              variant="link"
              className="px-0 font-normal h-auto"
              onClick={() => navigate("/auth", { state: { email: formData.email } })}
            >
              Fazer login
            </Button>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}

export default AuthSignup;
