
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';

interface ClientLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ClientLogo({ className = '', size = 'md' }: ClientLogoProps) {
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState<string | null>("ISODOC");
  const [isLoading, setIsLoading] = useState(true);
  const { session } = useAuth();
  const clientId = (session as any)?.client_id;

  const sizeClasses = {
    sm: "h-6 max-w-[80px]",
    md: "h-10 max-w-[140px]",
    lg: "h-16 max-w-[200px]"
  };

  useEffect(() => {
    async function fetchCompanyData() {
      try {
        setIsLoading(true);
        if (!clientId) {
          setCompanyLogo(null);
          setIsLoading(false);
          return;
        }
        const { data, error } = await supabase
          .from('company')
          .select('nome_fantasia, logo_url')
          .eq('client_id', clientId)
          .maybeSingle();
        
        if (error) {
          console.error("Erro ao buscar dados da empresa:", error);
          return;
        }
        
        if (data) {
          console.log("Logo URL carregado:", data.logo_url);
          setCompanyLogo(data.logo_url);
          setCompanyName(data.nome_fantasia || "ISODOC");
        }
      } catch (error) {
        console.error("Erro ao carregar dados da empresa:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCompanyData();
  }, [clientId]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center ${sizeClasses[size]} ${className}`}>
        <div className="animate-pulse bg-gray-200 rounded-md w-32 h-full"></div>
      </div>
    );
  }

  return (
    <Link to="/" className={`flex items-center justify-center ${className}`}>
      {companyLogo ? (
        <div className="flex items-center justify-center bg-white p-1 rounded-md">
          <img 
            src={companyLogo} 
            alt={companyName || "Logo da Empresa"}
            className={`object-contain ${sizeClasses[size]}`}
          />
        </div>
      ) : (
        <span className="font-semibold text-primary text-sm">{companyName || 'ISODOC'}</span>
      )}
    </Link>
  );
}

// Componente Logo substituto para quando não houver logo personalizado
function Logo({ size = "sm" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClass = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10"
  };
  return (
    <div className={`rounded-full bg-primary text-white flex items-center justify-center ${sizeClass[size]}`}>
      <span className="font-bold">I</span>
    </div>
  );
}
