import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import * as authApi from "../api/auth.js";
import { ApiError, SIGNED_OUT_EVENT } from "../lib/apiClient.js";
import { clearTokens, getRefreshToken, hasSession, setTokens } from "../lib/tokens.js";
import { initialsOf, roleLabel } from "../lib/mappers.js";

/** Roles allowed into this console at all. Everyone else is bounced. */
const OPS_ROLES = [
  "OPS_SUPER_ADMIN",
  "OPS_REVIEWER",
  "OPS_SUPPORT",
  "OPS_FINANCE",
  "OPS_READONLY",
];

/** Roles allowed to change a verification outcome — mirrors OpsDecider. */
const DECIDER_ROLES = ["OPS_SUPER_ADMIN", "OPS_REVIEWER"];

/**
 * Who can work a support ticket — reply, triage, resolve, close.
 *
 * Deliberately NOT the same list as DECIDER_ROLES. Answering a parent is not
 * the same act as approving a centre: OPS_SUPPORT exists to do the first and
 * must never do the second. The backend enforces this split in
 * `ops_support.OpsAgent`; this is the UI avoiding buttons that would 403.
 */
const SUPPORT_ROLES = ["OPS_SUPER_ADMIN", "OPS_REVIEWER", "OPS_SUPPORT"];

/** The API's UserOut, reshaped for the sidebar, topbar and permission checks. */
function toAccount(user) {
  return {
    id: user.id,
    publicId: user.public_id,
    name: user.full_name,
    email: user.email,
    phone: user.phone,
    roleValue: user.role,
    role: roleLabel(user.role),
    initials: initialsOf(user.full_name),
    avatarUrl: user.avatar_url,
    canDecide: DECIDER_ROLES.includes(user.role),
    canSupport: SUPPORT_ROLES.includes(user.role),
    isSuperAdmin: user.role === "OPS_SUPER_ADMIN",
  };
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Starts true only when tokens exist: with no session there is nothing to
  // verify, so /login must render immediately rather than flashing a spinner.
  const [booting, setBooting] = useState(() => hasSession());

  /** Drop the local session. `revoke` also kills the refresh token server-side. */
  const signOut = useCallback(async ({ revoke = true } = {}) => {
    const refreshToken = getRefreshToken();
    clearTokens();
    setUser(null);

    if (revoke && refreshToken) {
      // Best effort. A failed logout must never trap someone in the app.
      try {
        await authApi.logout(refreshToken);
      } catch {
        /* already expired or offline — nothing to do */
      }
    }
  }, []);

  // On a hard refresh the tokens are in storage but `user` is not, so ask the
  // API who we are before deciding whether to show the app or the login page.
  useEffect(() => {
    if (!hasSession()) return undefined;

    let cancelled = false;

    authApi
      .me()
      .then((data) => {
        if (cancelled) return;
        if (!OPS_ROLES.includes(data.role)) {
          clearTokens();
          setUser(null);
          return;
        }
        setUser(toAccount(data));
      })
      .catch(() => {
        if (!cancelled) {
          clearTokens();
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // apiClient fires this when a refresh fails mid-session. Without it the app
  // would keep rendering a dashboard whose every request 401s.
  useEffect(() => {
    const handle = () => setUser(null);
    window.addEventListener(SIGNED_OUT_EVENT, handle);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, handle);
  }, []);

  const signIn = useCallback(async ({ email, password, remember }) => {
    const data = await authApi.login(email.trim(), password);

    if (!OPS_ROLES.includes(data.user.role)) {
      // Authentication succeeded, authorisation did not. Do not keep the
      // tokens — a daycare owner has no business holding an ops session.
      throw new ApiError({
        status: 403,
        code: "NOT_OPS_STAFF",
        message: "This console is for Kribble operations staff only.",
      });
    }

    setTokens({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      remember,
    });

    const account = toAccount(data.user);
    setUser(account);
    return account;
  }, []);

  const value = useMemo(
    () => ({
      user,
      booting,
      signIn,
      signOut,
      /** `can("decide")` reads better in a component than a role array does. */
      can: (action) => {
        if (!user) return false;
        if (action === "decide") return user.canDecide;
        if (action === "support") return user.canSupport;
        if (action === "manageStaff") return user.isSuperAdmin;
        return true;
      },
    }),
    [user, booting, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
