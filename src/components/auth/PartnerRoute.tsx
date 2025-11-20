import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import { isTenantContext } from "@/hooks/useTenantContext";

interface PartnerRouteProps {
  children: React.ReactNode;
}

export const PartnerRoute = ({ children }: PartnerRouteProps) => {
  const { session, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (isTenantContext() || !!session.client_id) {
    return <Navigate to="/dashboard" replace />;
  }

  if (session.role !== "partner" && session.role !== "master") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
