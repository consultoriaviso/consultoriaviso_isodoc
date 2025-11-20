import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export function TenantLanding() {
  const { tenantId } = useParams<{ tenantId: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (tenantId) {
      // Store tenant ID in sessionStorage for later use
      sessionStorage.setItem('tenantId', tenantId);
      console.log('Accessing tenant URL:', tenantId);
      
      // Redirect directly to auth page with tenant parameter
      navigate(`/auth?tenant=${tenantId}`, { replace: true });
    } else {
      // If no tenantId, redirect to main auth page
      navigate('/auth', { replace: true });
    }
  }, [tenantId, navigate]);

  // Show loading state while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );
}