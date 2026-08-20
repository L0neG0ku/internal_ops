import { TODAY, addDays, formatDate } from "../utils/date.js";
import { createRandom, firstNames, lastNames, pick, reviewers } from "./pools.js";

/**
 * The role catalogue shown on the Users & Admins page.
 *
 * The people themselves come from GET /v1/ops/users — only these static
 * descriptions live here, because the API returns a role enum and nothing
 * that explains what the role is allowed to do. `apiRole` is the key that
 * matches them up with the counts in /v1/ops/users/stats.
 */
export const roles = [
  {
    id: "super-admin",
    apiRole: "OPS_SUPER_ADMIN",
    name: "Super Admin",
    description: "Full access, including billing, settings and admin management.",
    tone: "brand",
  },
  {
    id: "reviewer",
    apiRole: "OPS_REVIEWER",
    name: "Verification Reviewer",
    description: "Reviews onboarding applications and approves or rejects centers.",
    tone: "info",
  },
  {
    id: "support",
    apiRole: "OPS_SUPPORT",
    name: "Support Agent",
    description: "Handles tickets from daycare centers and parents.",
    tone: "success",
  },
  {
    id: "finance",
    apiRole: "OPS_FINANCE",
    name: "Finance",
    description: "Manages subscriptions, invoices, commissions and payouts.",
    tone: "warning",
  },
  {
    id: "read-only",
    apiRole: "OPS_READONLY",
    name: "Read-only",
    description: "Can view dashboards and reports but cannot make changes.",
    tone: "neutral",
  },
];

const lastLoginLabel = (hoursAgo) => {
  if (hoursAgo < 1) return "Just now";
  if (hoursAgo < 24) return `${hoursAgo} hours ago`;
  const days = Math.floor(hoursAgo / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
};

const seeded = [
  { name: "Admin Ops", email: "ops@kribblecare.com", role: "Super Admin", status: "Active", hours: 0, twoFactor: true },
  { name: "Sneha Kapoor", email: "sneha.kapoor@kribblecare.com", role: "Verification Reviewer", status: "Active", hours: 1, twoFactor: true },
  { name: "Rohit Jain", email: "rohit.jain@kribblecare.com", role: "Verification Reviewer", status: "Active", hours: 3, twoFactor: true },
  { name: "Anjali Mehta", email: "anjali.mehta@kribblecare.com", role: "Verification Reviewer", status: "Active", hours: 6, twoFactor: false },
  { name: "Vikas Sharma", email: "vikas.sharma@kribblecare.com", role: "Verification Reviewer", status: "Active", hours: 26, twoFactor: true },
  { name: "Farah Khan", email: "farah.khan@kribblecare.com", role: "Support Agent", status: "Active", hours: 2, twoFactor: true },
  { name: "Dev Menon", email: "dev.menon@kribblecare.com", role: "Support Agent", status: "Active", hours: 4, twoFactor: false },
  { name: "Ritika Bose", email: "ritika.bose@kribblecare.com", role: "Support Agent", status: "Active", hours: 9, twoFactor: true },
  { name: "Aman Verma", email: "aman.verma@kribblecare.com", role: "Finance", status: "Active", hours: 20, twoFactor: true },
  { name: "Kavya Reddy", email: "kavya.reddy@kribblecare.com", role: "Finance", status: "Invited", hours: 999, twoFactor: false },
  { name: "Nikhil Rao", email: "nikhil.rao@kribblecare.com", role: "Read-only", status: "Active", hours: 50, twoFactor: false },
  { name: "Pooja Desai", email: "pooja.desai@kribblecare.com", role: "Support Agent", status: "Suspended", hours: 340, twoFactor: false },
];

function generate() {
  const random = createRandom(4242);

  const base = seeded.map((person, index) => ({
    ...person,
    id: `USR-${1020 - index}`,
    addedDaysAgo: 30 + index * 11,
  }));

  const extra = Array.from({ length: 10 }, (_, index) => {
    const name = `${pick(random, firstNames)} ${pick(random, lastNames)}`;
    return {
      id: `USR-${1008 - index}`,
      name,
      email: `${name.toLowerCase().replace(/[^a-z]/g, ".")}@kribblecare.com`,
      role: roles[(index + 2) % roles.length].name,
      status: index % 7 === 0 ? "Invited" : "Active",
      hours: 5 + Math.floor(random() * 200),
      twoFactor: random() > 0.35,
      addedDaysAgo: 160 + index * 9,
    };
  });

  return [...base, ...extra].map((person) => ({
    id: person.id,
    name: person.name,
    email: person.email,
    initials: person.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    tone: roles.find((role) => role.name === person.role)?.tone || "brand",
    role: person.role,
    status: person.status,
    lastLogin: person.status === "Invited" ? "Never" : lastLoginLabel(person.hours),
    twoFactor: person.twoFactor,
    addedOn: formatDate(addDays(TODAY, -person.addedDaysAgo)),
  }));
}

export const adminUsers = generate();

export const adminCounts = {
  total: adminUsers.length,
  active: adminUsers.filter((user) => user.status === "Active").length,
  invited: adminUsers.filter((user) => user.status === "Invited").length,
  suspended: adminUsers.filter((user) => user.status === "Suspended").length,
  twoFactor: adminUsers.filter((user) => user.twoFactor).length,
};

export const roleOptions = ["All Roles", ...roles.map((role) => role.name)];
export const userStatusOptions = ["All Status", "Active", "Invited", "Suspended"];

/** Support agents and super admins are the people tickets get assigned to. */
export const assignableAgents = adminUsers.filter(
  (user) => user.status === "Active" && ["Support Agent", "Super Admin"].includes(user.role)
);

export { reviewers };
