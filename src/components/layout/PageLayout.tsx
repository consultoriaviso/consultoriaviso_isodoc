
import React from "react";
import { Button } from "../ui/button";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export interface PageLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
  backUrl?: string;
  className?: string;
}

export function PageLayout({ 
  children, 
  title, 
  description, 
  backUrl,
  className
}: PageLayoutProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backUrl) {
      navigate(backUrl);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className={`w-full px-6 py-6 ${className || ''}`}>
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col space-y-2">
          {backUrl !== undefined && (
            <Button
              variant="ghost"
              className="w-fit p-0 h-auto text-muted-foreground hover:text-foreground"
              onClick={handleBack}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              {backUrl === "/dashboard" ? "Voltar ao Painel de Controle" : "Voltar"}
            </Button>
          )}
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
