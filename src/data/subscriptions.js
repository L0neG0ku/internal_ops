import { centerPlanCounts } from "./centerPlans.js";

const share = (value) => Math.round((value / centerPlanCounts.total) * 100);

/** Dashboard donut — listing plans, so it agrees with the Subscriptions page. */
export const subscriptionSummary = {
  centerValue: centerPlanCounts.active.toLocaleString("en-IN"),
  centerLabel: "Active",
  segments: [
    {
      id: "active",
      label: "Active",
      value: centerPlanCounts.active.toLocaleString("en-IN"),
      share: share(centerPlanCounts.active),
      color: "var(--brand-600)",
    },
    {
      id: "expiring",
      label: "Expiring Soon",
      value: String(centerPlanCounts.expiring),
      share: share(centerPlanCounts.expiring),
      color: "var(--warning)",
    },
    {
      id: "pastdue",
      label: "Past Due",
      value: String(centerPlanCounts.pastDue),
      share: share(centerPlanCounts.pastDue),
      color: "var(--danger)",
    },
    {
      id: "cancelled",
      label: "Cancelled",
      value: String(centerPlanCounts.cancelled),
      share: share(centerPlanCounts.cancelled),
      color: "#d9d7e4",
    },
  ],
};
