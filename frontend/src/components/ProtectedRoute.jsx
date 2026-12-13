import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/** Redirects anonymous users to /login, and non-admins away from admin pages. */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
}
