/** Single source of truth for status → colour across every page. */
export const statusTones = {
  // Verification
  Pending: "warning",
  "In Review": "info",
  "Changes Requested": "brand",
  Approved: "success",
  Verified: "success",
  Rejected: "danger",

  // Accounts
  Active: "success",
  Inactive: "neutral",
  Suspended: "danger",
  Invited: "info",

  // Subscriptions
  "Past Due": "danger",
  "Expiring Soon": "warning",
  Cancelled: "neutral",
  Paused: "warning",

  // Invoices
  Paid: "success",
  Overdue: "danger",
  Failed: "danger",
  Refunded: "info",

  // Plans
  Premium: "brand",
  Basic: "info",
  Free: "neutral",

  // Tickets
  Open: "warning",
  "In Progress": "info",
  "Waiting for Response": "brand",
  Resolved: "success",
  Closed: "neutral",
  Urgent: "danger",
  High: "warning",
  Medium: "info",
  Low: "neutral",

  // Admin roles
  "Super Admin": "brand",
  "Verification Reviewer": "info",
  "Support Agent": "success",
  Finance: "warning",
  "Read-only": "neutral",

  // Requester type
  Daycare: "brand",
  Parent: "info",
};
