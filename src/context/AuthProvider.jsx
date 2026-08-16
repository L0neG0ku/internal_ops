import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import { adminUsers } from "../data/adminUsers.js";

const STORAGE_KEY = "kinderly.auth.user";

/**
 * Front-end only session. There is no backend yet, so `signIn` accepts any
 * well-formed credentials and simply remembers who is using the console.
 *
 * To wire this to a real API later, replace the body of `signIn` with the
 * request and keep everything else — the rest of the app only reads `user`.
 */
function readStoredUser() {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) || window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function titleCase(value) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

/** Known staff get their real role; anyone else is treated as a Super Admin. */
function resolveUser(email) {
  const match = adminUsers.find((user) => user.email.toLowerCase() === email.toLowerCase());
  if (match) {
    return { name: match.name, email: match.email, role: match.role, initials: match.initials };
  }

  const name = titleCase(email.split("@")[0].replace(/[._-]+/g, " ")) || "Admin";
  return {
    name,
    email,
    role: "Super Admin",
    initials: name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  };
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const signIn = useCallback(async ({ email, remember }) => {
    // Stand-in for the network round trip, so the button's loading state is real.
    await new Promise((resolve) => setTimeout(resolve, 650));

    const nextUser = resolveUser(email.trim());

    try {
      const store = remember ? window.localStorage : window.sessionStorage;
      store.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      (remember ? window.sessionStorage : window.localStorage).removeItem(STORAGE_KEY);
    } catch {
      // Private browsing can block storage — the session still works in memory.
    }

    setUser(nextUser);
    return nextUser;
  }, []);

  const signOut = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
