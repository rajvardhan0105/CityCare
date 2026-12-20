import { Navigate, Outlet } from "react-router-dom";
import { Loader } from "@/components/common/Loader";
import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/types/user.types";

export function RoleBasedRoute({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const { role, loading, firebaseUser } = useAuth();
  if (loading) return <Loader fullScreen label="Checking role permissions..." />;
  if (!firebaseUser || !role) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(role)) {
    return <Navigate to={role === "admin" ? "/admin/dashboard" : "/citizen/dashboard"} replace />;
  }
  return <Outlet />;
}
