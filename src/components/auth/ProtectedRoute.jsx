import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import "./ProtectedRoute.css";

/**
 * Bounces signed-out visitors to /login, remembering where they were headed.
 *
 * The `booting` gate matters: on a page refresh the tokens are in storage but
 * `user` is still null while /auth/me is in flight. Without it, every refresh
 * would redirect a signed-in admin to the login screen and back again.
 */
export default function ProtectedRoute({ children }) {
  const { user, booting } = useAuth();
  const location = useLocation();

  if (booting) {
    return (
      <div className="route-boot" role="status" aria-live="polite">
        <span className="route-boot__spinner" aria-hidden="true" />
        <p>Restoring your session…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
