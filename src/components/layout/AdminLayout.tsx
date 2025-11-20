
import React from "react";
import { Navbar } from "./Navbar";
import { AdminSidebar } from "./AdminSidebar";
import { useProfile } from "@/hooks/useProfile";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "sonner";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { profile, isLoading } = useProfile();
  const { session } = useAuth();
  const navigate = useNavigate();
  
  React.useEffect(() => {
    // Check if user is a SaaS admin
    if (session && session.email !== "consultoriaviso@gmail.com") {
      toast.error("Acesso negado. Apenas o administrador SaaS pode acessar esta página.");
      navigate("/", { replace: true });
    }
  }, [session, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <TooltipProvider>
        <div className="flex h-screen overflow-hidden">
          <AdminSidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Navbar />
            <main className="flex-1 overflow-y-auto bg-background px-6 py-6">
              {children}
            </main>
          </div>
        </div>
      </TooltipProvider>
    </SidebarProvider>
  );
}
