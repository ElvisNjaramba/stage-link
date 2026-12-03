import { Navigate, Outlet, useLocation } from "react-router-dom";
import { homeFor, useAuth } from "../hooks/useAuth";

function PageSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center text-gray-500">
      Loading…
    </div>
  );
}

/** Any signed-in user. Use as a layout route or wrap children. */
export function RequireAuth({ children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children ?? <Outlet />;
}

/**
 * Signed in with a specific role. With `activated`, creators must also have
 * paid the activation fee (can_go_live), otherwise they are sent to /payment.
 */
export function RequireRole({ role, activated = false, children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
  if (activated && !user.can_go_live) return <Navigate to="/payment" replace />;
  return children ?? <Outlet />;
}
