
import { useEffect } from "react";
import { Navigate } from "react-router-dom";

export function UsersDashboard() {
  // Log for debugging
  useEffect(() => {
    console.log("UsersDashboard - Redirecting to /users");
  }, []);
  
  // This page is now just a redirect to the implementation in UsersManagementPage
  return <Navigate to="/users" replace />;
}
