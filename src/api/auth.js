/** Auth endpoints. One function per call, no logic — see AuthProvider. */

import { api } from "../lib/apiClient.js";

export const login = (email, password) =>
  api.post("/auth/login", { email, password }, { auth: false });

export const logout = (refreshToken) =>
  api.post("/auth/logout", { refresh_token: refreshToken }, { auth: false });

export const me = (options) => api.get("/auth/me", options);

export const changePassword = (currentPassword, newPassword) =>
  api.post("/auth/password/change", {
    current_password: currentPassword,
    new_password: newPassword,
  });
