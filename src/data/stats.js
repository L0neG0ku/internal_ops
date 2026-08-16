import { invoiceSummary } from "./invoices.js";
import { centerPlanCounts } from "./centerPlans.js";
import { formatCurrency } from "../utils/format.js";

export const statCards = [
  {
    id: "centers",
    label: "Total Daycare Centers",
    value: "1,248",
    delta: "28 this week",
    direction: "up",
    tone: "brand",
    icon: "building",
    series: [18, 22, 20, 27, 24, 31, 29, 36, 33, 41, 38, 46],
  },
  {
    id: "verifications",
    label: "Pending Verifications",
    value: "56",
    delta: "6 from yesterday",
    direction: "down",
    tone: "warning",
    icon: "fileText",
    series: [42, 46, 44, 50, 47, 53, 49, 56, 52, 58, 54, 51],
  },
  {
    id: "subscriptions",
    label: "Active Subscriptions",
    value: centerPlanCounts.active.toLocaleString("en-IN"),
    delta: "18 this week",
    direction: "up",
    tone: "success",
    icon: "shieldCheck",
    series: [20, 24, 22, 29, 26, 33, 31, 38, 35, 43, 40, 48],
  },
  {
    id: "tickets",
    label: "Open Support Tickets",
    value: "32",
    delta: "4 from yesterday",
    direction: "down",
    tone: "info",
    icon: "headset",
    series: [30, 34, 31, 38, 35, 30, 36, 33, 40, 37, 43, 39],
  },
  {
    id: "payments",
    label: "Pending Payments",
    value: formatCurrency(invoiceSummary.pendingAmount),
    delta: `${invoiceSummary.pendingCount} invoices`,
    direction: "flat",
    tone: "danger",
    icon: "receipt",
    series: [26, 30, 28, 34, 31, 38, 34, 41, 37, 44, 40, 47],
  },
];
