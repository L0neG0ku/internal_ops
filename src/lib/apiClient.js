/**
 * The single door to the Kribble API.
 *
 * Nothing in the app calls `fetch` directly. Going through here means four
 * things are handled once instead of in every component:
 *
 *   1. the base URL and the /v1 prefix
 *   2. the Authorization header
 *   3. unwrapping the API's envelope — `{ success, data }` becomes `data`,
 *      and `{ success: false, error }` becomes a thrown ApiError
 *   4. a silent token refresh when the access token has expired
 */

import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "./tokens.js";

/**
 * Defaults to the Vite dev proxy (see vite.config.js), so no CORS setup is
 * needed locally. Point VITE_API_BASE_URL at the real origin in production,
 * e.g. https://api.kribblecare.com/v1
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");

/** Fired when the refresh token is gone or rejected — AuthProvider listens. */
export const SIGNED_OUT_EVENT = "kribble:signed-out";

/**
 * Every failure the app can see, in one shape.
 *
 * `code` is the machine-readable string from the backend ("EMAIL_TAKEN"),
 * `fields` maps onto form inputs, and `status` is the HTTP code. Components
 * branch on `code`; humans read `message`.
 */
export class ApiError extends Error {
  constructor({ status, code, message, fields, extra }) {
    super(message || "Something went wrong.");
    this.name = "ApiError";
    this.status = status;
    this.code = code || "UNKNOWN";
    this.fields = fields || null;
    this.extra = extra || null;
  }

  get isAuthError() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }

  /** True when the network never reached the server at all. */
  get isOffline() {
    return this.code === "NETWORK";
  }
}

function buildUrl(path, params) {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!params) return url;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    // Arrays repeat the key: ?role=OPS_REVIEWER&role=OPS_SUPER_ADMIN
    if (Array.isArray(value)) value.forEach((item) => search.append(key, item));
    else search.append(key, value);
  }

  const query = search.toString();
  return query ? `${url}?${query}` : url;
}

async function readBody(response) {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

function toApiError(response, body) {
  const error = body?.error || {};
  const { code, message, fields, ...extra } = error;

  return new ApiError({
    status: response.status,
    code,
    message: message || defaultMessage(response.status),
    fields,
    extra: Object.keys(extra).length ? extra : null,
  });
}

function defaultMessage(status) {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have access to this.";
  if (status === 404) return "We couldn't find that.";
  if (status >= 500) return "The server had a problem. Please try again.";
  return "Something went wrong.";
}

// --- Token refresh ----------------------------------------------------------
// If five requests 401 at the same moment we must refresh ONCE, not five
// times — the backend rotates the refresh token, so the second call would be
// using a token the first already invalidated. This promise is that lock.
let refreshInFlight = null;

async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const response = await fetch(buildUrl("/auth/refresh"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (!response.ok) return false;

        const body = await readBody(response);
        const data = body?.data;
        if (!data?.access_token || !data?.refresh_token) return false;

        setTokens({ accessToken: data.access_token, refreshToken: data.refresh_token });
        return true;
      } catch {
        return false;
      } finally {
        // Cleared on the next tick so concurrent callers all see this result.
        setTimeout(() => {
          refreshInFlight = null;
        }, 0);
      }
    })();
  }

  return refreshInFlight;
}

function signOutLocally() {
  clearTokens();
  window.dispatchEvent(new CustomEvent(SIGNED_OUT_EVENT));
}

/**
 * Make one API call.
 *
 * Returns the envelope's `data`. When the endpoint is paginated the `meta`
 * block is attached as a non-enumerable property, so `result.meta.total`
 * works without changing the shape of the array itself.
 */
export async function request(
  path,
  { method = "GET", body, params, signal, auth = true, retryOn401 = true } = {}
) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError({
      status: 0,
      code: "NETWORK",
      message: "Can't reach the server. Check that the API is running.",
    });
  }

  // Expired access token: refresh once, then replay the original request.
  if (response.status === 401 && auth && retryOn401) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return request(path, { method, body, params, signal, auth, retryOn401: false });
    }
    signOutLocally();
  }

  const payload = await readBody(response);

  if (!response.ok) throw toApiError(response, payload);
  if (payload === null) return null;

  const data = "data" in payload ? payload.data : payload;
  if (payload.meta && data && typeof data === "object") {
    Object.defineProperty(data, "meta", { value: payload.meta, enumerable: false });
  }
  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body }),
  patch: (path, body, options) => request(path, { ...options, method: "PATCH", body }),
  put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
  del: (path, options) => request(path, { ...options, method: "DELETE" }),
};
