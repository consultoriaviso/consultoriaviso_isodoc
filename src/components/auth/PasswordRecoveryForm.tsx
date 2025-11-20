
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

interface PasswordRecoveryFormProps {
  email: string;
  isLoading: boolean;
  loginError: string | null;
  onEmailChange: (email: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onBackToLogin: () => void;
}

export const PasswordRecoveryForm = ({
  email,
  isLoading,
  loginError,
  onEmailChange,
  onSubmit,
  onBackToLogin,
}: PasswordRecoveryFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {loginError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{loginError}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="recoveryEmail">E-mail</Label>
        <Input
          id="recoveryEmail"
          type="email"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          required
        />
      </div>

      <div className="flex flex-col space-y-4">
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Enviando..." : "Enviar instruções"}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onBackToLogin}
          disabled={isLoading}
        >
          Voltar para login
        </Button>
      </div>
    </form>
  );
};
