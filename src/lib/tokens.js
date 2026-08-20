/**
 * Where the session lives.
 *
 * Two tokens come back from the API:
 *   access  — short-lived (15 min), sent on every request
 *   refresh — long-lived (30 days), only ever sent to /auth/refresh
 *
 * "Remember me" picks the storage: localStorage survives closing the browser,
 * sessionStorage dies with the tab. Everything else in the app goes through
 * the helpers below so only this file knows which one is in use.
 */

const ACCESS_KEY = "kribble.ops.access";
const REFRESH_KEY = "kribble.ops.refresh";
const REMEMBER_KEY = "kribble.ops.remember";

/** Private browsing can throw on any storage access, so every call is guarded. */
function safe(run, fallback = null) {
  try {
    return run();
  } catch {
    return fallback;
  }
}

function stores() {
  return [window.localStorage, window.sessionStorage];
}

function activeStore() {
  const remembered = safe(() => window.localStorage.getItem(REMEMBER_KEY) === "1", false);
  return remembered ? window.localStorage : window.sessionStorage;
}

function read(key) {
  return safe(() => {
    for (const store of stores()) {
      const value = store.getItem(key);
      if (value) return value;
    }
    return null;
  });
}

export function getAccessToken() {
  return read(ACCESS_KEY);
}

export function getRefreshToken() {
  return read(REFRESH_KEY);
}

/** Called after login and after every successful refresh. */
export function setTokens({ accessToken, refreshToken, remember }) {
  safe(() => {
    if (typeof remember === "boolean") {
      window.localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0");
    }
    const store = activeStore();
    const other = store === window.localStorage ? window.sessionStorage : window.localStorage;

    store.setItem(ACCESS_KEY, accessToken);
    store.setItem(REFRESH_KEY, refreshToken);
    other.removeItem(ACCESS_KEY);
    other.removeItem(REFRESH_KEY);
  });
}

export function clearTokens() {
  safe(() => {
    for (const store of stores()) {
      store.removeItem(ACCESS_KEY);
      store.removeItem(REFRESH_KEY);
      store.removeItem(REMEMBER_KEY);
    }
  });
}

export function hasSession() {
  return Boolean(getAccessToken() && getRefreshToken());
}
