import { centerCounts } from "./daycareCenters.js";
import { ticketCounts } from "./tickets.js";

/** Badges read from the same data the pages use, so they never drift. */
export const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard", path: "/" },
  {
    id: "verifications",
    label: "Verifications",
    icon: "shieldCheck",
    path: "/verifications",
    badge: centerCounts.pending,
  },
  { id: "centers", label: "Daycare Centers", icon: "building", path: "/centers" },
  { id: "subscriptions", label: "Subscriptions", icon: "card", path: "/subscriptions" },
  {
    id: "tickets",
    label: "Support Tickets",
    icon: "headset",
    path: "/support-tickets",
    badge: ticketCounts.open,
  },
  { id: "reports", label: "Reports & Analytics", icon: "barChart", path: "/reports" },
  { id: "users", label: "Users & Admins", icon: "users", path: "/users" },
  { id: "notifications", label: "Notifications", icon: "bell", path: "/notifications" },
  { id: "settings", label: "Settings", icon: "settings", path: "/settings" },
];

export const currentUser = {
  name: "Admin",
  role: "Super Admin",
  initials: "A",
};

export const sidebarAccount = {
  name: "Admin Ops",
  role: "Super Admin",
  initials: "AO",
};

export const workspaces = [
  { id: "abc", name: "ABC Daycare Center" },
  { id: "north", name: "North Zone Operations" },
  { id: "west", name: "West Zone Operations" },
];
