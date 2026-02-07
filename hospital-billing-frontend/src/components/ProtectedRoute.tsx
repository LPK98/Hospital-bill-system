import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to the user's own dashboard when unauthorized
    const home =
      user.role === "doctor"
        ? "/doctor/dashboard"
        : user.role === "patient"
          ? "/patient/dashboard"
          : "/dashboard";
    return <Navigate to={home} replace />;
  }

  return <>{children}</>;
}
