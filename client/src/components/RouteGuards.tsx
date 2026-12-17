import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth, type Role } from "./AuthContext";

export function ProtectedRoute({ role }: { role?: Role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <p className="flex min-h-screen items-center justify-center text-sm text-slate-400">Loading...</p>
    );
  }

  if (!user) {
    return (
      <Navigate to={"/login"} replace state={{ from: location }} />
    );
  }

  if (role && user.role !== role) {
    return (
      <Navigate to={"/"} replace />
    );
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <p className="flex min-h-screen items-center justify-center text-sm text-slate-400">Loading...</p>
    );
  }

  if (user) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/";
    return <Navigate to={from} replace />
  }

  return <Outlet />;
}
