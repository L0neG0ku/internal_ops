import { TODAY, addDays, formatDate, formatTime } from "../utils/date.js";

/** Feed behind the topbar bell. Each item deep-links to the record it's about. */
export const notificationCategories = [
  { id: "all", label: "All" },
  { id: "verification", label: "Verifications" },
  { id: "payment", label: "Payments" },
  { id: "ticket", label: "Tickets" },
  { id: "system", label: "System" },
];

const raw = [
  { hoursAgo: 0.4, category: "verification", tone: "warning", icon: "clock", title: "5 verifications are approaching the 24 hour SLA", body: "Little Stars Daycare, Happy Tots Center and 3 others are still awaiting a decision.", link: "/verifications", unread: true },
  { hoursAgo: 1.2, category: "payment", tone: "danger", icon: "alertCircle", title: "Parent payment failed", body: "₹8,400 from Meera Iyer for Bloom Kids Academy could not be collected.", link: "/subscriptions", unread: true },
  { hoursAgo: 2, category: "ticket", tone: "brand", icon: "headset", title: "New urgent ticket TKT-1400", body: "Verification pending for more than 48 hours — raised by a daycare owner.", link: "/support-tickets", unread: true },
  { hoursAgo: 3.5, category: "verification", tone: "success", icon: "checkCircle", title: "Bright Minds Playhouse was approved", body: "Approved by Sneha Kapoor after a 2 hour review.", link: "/verifications", unread: true },
  { hoursAgo: 4.5, category: "payment", tone: "success", icon: "receipt", title: "Commission settled for the week", body: "₹1,84,200 in commission was settled across 412 parent payments.", link: "/subscriptions", unread: true },
  { hoursAgo: 6, category: "verification", tone: "brand", icon: "building", title: "New application received", body: "Sunshine Daycare, Chennai submitted its onboarding form.", link: "/verifications", unread: true },
  { hoursAgo: 8, category: "system", tone: "info", icon: "settings", title: "Verification SLA changed to 24 hours", body: "Updated by Admin Ops in Settings → Verification Rules.", link: "/settings", unread: false },
  { hoursAgo: 26, category: "payment", tone: "warning", icon: "card", title: "16 listing plans are past due", body: "Total outstanding is ₹52,400 across 16 daycare centers.", link: "/subscriptions", unread: false },
  { hoursAgo: 28, category: "ticket", tone: "success", icon: "message", title: "12 tickets resolved yesterday", body: "Average first response time was 41 minutes.", link: "/support-tickets", unread: false },
  { hoursAgo: 30, category: "verification", tone: "danger", icon: "xCircle", title: "Tiny Treasures was rejected", body: "Fire safety certificate could not be validated.", link: "/verifications", unread: false },
  { hoursAgo: 34, category: "system", tone: "brand", icon: "userPlus", title: "Kavya Reddy was invited as Finance", body: "Invitation sent by Admin Ops — not yet accepted.", link: "/users", unread: false },
  { hoursAgo: 50, category: "payment", tone: "info", icon: "trendUp", title: "Monthly recurring revenue crossed ₹39L", body: "Listing plans grew 4.2% week on week.", link: "/reports", unread: false },
  { hoursAgo: 54, category: "verification", tone: "warning", icon: "message", title: "Changes requested for Bloom Kids Academy", body: "Two documents need to be re-uploaded by the owner.", link: "/verifications", unread: false },
  { hoursAgo: 72, category: "system", tone: "info", icon: "shieldCheck", title: "Two-factor authentication is now mandatory", body: "8 admins still need to enrol.", link: "/settings", unread: false },
  { hoursAgo: 96, category: "ticket", tone: "brand", icon: "headset", title: "Ticket volume up 18% this week", body: "Payments is the fastest growing category.", link: "/reports", unread: false },
];

function group(hoursAgo) {
  if (hoursAgo < 24) return "Today";
  if (hoursAgo < 48) return "Yesterday";
  return "Earlier";
}

export const notifications = raw.map((item, index) => {
  const at = new Date(TODAY);
  at.setHours(at.getHours() - Math.round(item.hoursAgo));

  return {
    ...item,
    id: `NTF-${300 - index}`,
    group: group(item.hoursAgo),
    date: formatDate(at),
    time: formatTime(at),
    when: item.hoursAgo < 1 ? "Just now" : item.hoursAgo < 24 ? formatTime(at) : formatDate(addDays(at, 0)),
  };
});

export const notificationGroups = ["Today", "Yesterday", "Earlier"];
export const unreadCount = notifications.filter((item) => item.unread).length;
