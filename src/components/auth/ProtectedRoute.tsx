
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import { isTenantContext } from "@/hooks/useTenantContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { session, isLoading } = useAuth();
  const location = useLocation();

  // Wait until auth is checked
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Handle unauthenticated users
  if (!session) {
    console.log("Unauthorized access attempt, redirecting to login", location.pathname);
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (isTenantContext() && location.pathname.startsWith("/partner")) {
    return <Navigate to="/dashboard" replace />;
  }

  // Handle role-based access if requiredRole is specified
  if (requiredRole && session.role !== requiredRole && session.role !== "master") {
    console.log("Insufficient permissions, user role:", session.role, "required:", requiredRole);
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
