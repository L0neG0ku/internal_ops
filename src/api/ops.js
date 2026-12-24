/**
 * Every /v1/ops call the console makes.
 *
 * Keeping them here means a route change on the backend is a one-line edit in
 * one file, and every page shares the same query-parameter spelling.
 */

import { api } from "../lib/apiClient.js";

// --- Verification queue -----------------------------------------------------
export const verificationStats = (options) =>
  api.get("/ops/verification-requests/stats", options);

/**
 * @param {object} params
 *   status, city, assigned_to ("me" | "unassigned" | uuid), q, sort, page, per_page
 */
export const listVerifications = (params, options) =>
  api.get("/ops/verification-requests", { ...options, params });

export const getVerification = (id, options) =>
  api.get(`/ops/verification-requests/${id}`, options);

export const assignReviewer = (id, reviewerId) =>
  api.post(`/ops/verification-requests/${id}/assign`, { reviewer_id: reviewerId });

export const startReview = (id) =>
  api.post(`/ops/verification-requests/${id}/start-review`);

/** @param {{call?:boolean, inspection?:boolean, checks?:boolean, staff?:boolean}} stages */
export const updateStages = (id, stages) =>
  api.patch(`/ops/verification-requests/${id}/stages`, stages);

export const requestChanges = (id, note, documentIds = []) =>
  api.post(`/ops/verification-requests/${id}/request-changes`, {
    note,
    document_ids: documentIds,
  });

export const approve = (id, { note, publishImmediately = true } = {}) =>
  api.post(`/ops/verification-requests/${id}/approve`, {
    note: note || null,
    publish_immediately: publishImmediately,
  });

export const reject = (id, note) =>
  api.post(`/ops/verification-requests/${id}/reject`, { note });

// --- Documents --------------------------------------------------------------
export const reviewDocument = (documentId, status, note) =>
  api.patch(`/ops/documents/${documentId}`, { status, note: note || null });

// --- Centres ----------------------------------------------------------------
export const daycareStats = (options) => api.get("/ops/daycares/stats", options);

export const listDaycares = (params, options) =>
  api.get("/ops/daycares", { ...options, params });

export const getDaycare = (id, options) => api.get(`/ops/daycares/${id}`, options);

export const publishDaycare = (id) => api.post(`/ops/daycares/${id}/publish`);

export const unpublishDaycare = (id, reason) =>
  api.post(`/ops/daycares/${id}/unpublish`, { reason });

/**
 * Set or clear a centre's map pin.
 *
 * Ops owns this because `PATCH /daycares/me` is locked once a centre leaves
 * draft, so a published centre can never get coordinates from the owner
 * console — and the parent app's "centres near me" has nothing to sort by
 * until someone sets them.
 *
 * A PUT of the whole pin: pass nulls to take the centre off the map.
 */
export const setDaycareLocation = (id, latitude, longitude) =>
  api.put(`/ops/daycares/${id}/location`, { latitude, longitude });

// --- Staff ------------------------------------------------------------------
export const userStats = (options) => api.get("/ops/users/stats", options);

export const listUsers = (params, options) =>
  api.get("/ops/users", { ...options, params });

/** The two roles allowed to decide a verification — the assign dropdown. */
export const listReviewers = (options) =>
  api.get("/ops/users", {
    ...options,
    params: { role: ["OPS_REVIEWER", "OPS_SUPER_ADMIN"], status: "ACTIVE", per_page: 100 },
  });

// --- Support tickets --------------------------------------------------------
// The queue mirrors the verification queue's parameter spelling, so the same
// FilterBar / useServerTable plumbing works unchanged.
export const ticketStats = (options) => api.get("/ops/tickets/stats", options);

/**
 * @param {object} params
 *   status, category, priority, assigned_to ("me" | "unassigned" | uuid),
 *   daycare_id, q, page, per_page
 */
export const listTickets = (params, options) =>
  api.get("/ops/tickets", { ...options, params });

export const getTicket = (id, options) => api.get(`/ops/tickets/${id}`, options);

/** `internal: true` leaves a note the requester never sees. */
export const replyToTicket = (id, body, { internal = false } = {}) =>
  api.post(`/ops/tickets/${id}/messages`, { body, internal });

/**
 * Status, priority, category and assignee. Pass `unassign: true` to clear the
 * assignee — a null `assignee_user_id` means "leave it alone", because every
 * field on this PATCH is optional.
 */
export const triageTicket = (id, changes) => api.patch(`/ops/tickets/${id}`, changes);

/** Not terminal: a reply from the requester reopens it. */
export const resolveTicket = (id) => api.post(`/ops/tickets/${id}/resolve`);

/** Terminal. A new problem is a new ticket. */
export const closeTicket = (id) => api.post(`/ops/tickets/${id}/close`);

/** The agents a ticket can be assigned to. */
export const listSupportAgents = (options) =>
  api.get("/ops/users", {
    ...options,
    params: {
      role: ["OPS_SUPPORT", "OPS_REVIEWER", "OPS_SUPER_ADMIN"],
      status: "ACTIVE",
      per_page: 100,
    },
  });

// --- Reports ----------------------------------------------------------------
/** Everything the Reports screen draws, in one call. @param {string} range 7d|30d|90d|12m */
export const reports = (range, options) =>
  api.get("/ops/reports", { ...options, params: { range } });

// --- Billing ----------------------------------------------------------------
export const billingSummary = (options) => api.get("/ops/billing/summary", options);

export const listPlans = (options) => api.get("/ops/billing/plans", options);

/** What Kribble charges is data, not code — price and interval live in the row. */
export const createPlan = (plan) => api.post("/ops/billing/plans", plan);
export const updatePlan = (id, changes) => api.patch(`/ops/billing/plans/${id}`, changes);

export const listSubscriptions = (params, options) =>
  api.get("/ops/billing/subscriptions", { ...options, params });

/** One subscription per centre: assigning again moves it rather than duplicating. */
export const assignPlan = (body) => api.put("/ops/billing/subscriptions", body);

export const setAutoRenew = (id, autoRenew) =>
  api.patch(`/ops/billing/subscriptions/${id}/auto-renew`, { auto_renew: autoRenew });

export const listOpsInvoices = (params, options) =>
  api.get("/ops/billing/invoices", { ...options, params });

// --- Activity feed ----------------------------------------------------------
export const activity = (params, options) =>
  api.get("/ops/activity", { ...options, params });

export const activityCounts = (options) => api.get("/ops/activity/counts", options);

/** Pass `{ all: true }` to clear everything. Safe to call twice. */
export const markActivityRead = (body) => api.post("/ops/activity/read", body);

// --- Settings ---------------------------------------------------------------
export const getSettings = (options) => api.get("/ops/settings", options);

/** All or nothing: the API refuses the whole change if any value is invalid. */
export const updateSettings = (changes) => api.patch("/ops/settings", { changes });
