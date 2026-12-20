import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader } from "@/components/common/Loader";
import { useAuth } from "@/hooks/useAuth";

export function ProtectedRoute() {
  const { firebaseUser, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader fullScreen label="Verifying authentication session..." />;
  if (!firebaseUser) return <Navigate to="/login" state={{ from: location }} replace />;
  return <Outlet />;
}
