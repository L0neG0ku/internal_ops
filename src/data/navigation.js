/**
 * The nav itself. Badge NUMBERS are not here any more.
 *
 * They used to come from `daycareCenters.js` and `tickets.js`, which was
 * fine while both screens were mock and actively wrong once they were not:
 * the sidebar advertised 32 open tickets beside a queue holding 4. A badge
 * that disagrees with the screen it points at is worse than no badge.
 *
 * `badgeKey` names which live counter the Sidebar should read. See
 * Sidebar.jsx, which fetches them.
 */
export const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard", path: "/" },
  {
    id: "verifications",
    label: "Verifications",
    icon: "shieldCheck",
    path: "/verifications",
    badgeKey: "verifications",
  },
  { id: "centers", label: "Daycare Centers", icon: "building", path: "/centers" },
  { id: "subscriptions", label: "Subscriptions", icon: "card", path: "/subscriptions" },
  {
    id: "tickets",
    label: "Support Tickets",
    icon: "headset",
    path: "/support-tickets",
    badgeKey: "tickets",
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
