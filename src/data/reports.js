import { centerCounts, daycareCenters } from "./daycareCenters.js";
import { centerPlanCounts, platformMRR } from "./centerPlans.js";
import { commissionMRR, parentGMV, parentSubscriptionCounts } from "./parentSubscriptions.js";
import { invoiceSummary } from "./invoices.js";

/** Ranges the whole report page reacts to. */
export const reportRanges = ["Last 30 days", "Last 90 days", "Last 12 months"];

const revenueSeries = {
  "Last 30 days": {
    points: [
      ["Jun 25", 780000], ["Jun 28", 840000], ["Jul 1", 910000], ["Jul 4", 880000],
      ["Jul 7", 960000], ["Jul 10", 1020000], ["Jul 13", 990000], ["Jul 16", 1080000],
      ["Jul 19", 1140000], ["Jul 22", 1190000], ["Jul 24", 1245678],
    ],
    ticks: [0, 500000, 1000000, 1500000],
    labels: ["Jun 25", "Jul 4", "Jul 13", "Jul 24"],
  },
  "Last 90 days": {
    points: [
      ["Apr", 620000], ["Apr 15", 700000], ["May", 760000], ["May 15", 840000],
      ["Jun", 920000], ["Jun 15", 1010000], ["Jul", 1140000], ["Jul 24", 1245678],
    ],
    ticks: [0, 500000, 1000000, 1500000],
    labels: ["Apr", "May", "Jun", "Jul 24"],
  },
  "Last 12 months": {
    points: [
      ["Aug", 310000], ["Sep", 365000], ["Oct", 420000], ["Nov", 470000],
      ["Dec", 540000], ["Jan", 610000], ["Feb", 690000], ["Mar", 760000],
      ["Apr", 850000], ["May", 940000], ["Jun", 1080000], ["Jul", 1245678],
    ],
    ticks: [0, 500000, 1000000, 1500000],
    labels: ["Aug", "Nov", "Feb", "Jul"],
  },
};

const verificationSeries = {
  "Last 30 days": [
    ["W1", 218], ["W2", 246], ["W3", 231], ["W4", 268], ["W5", 284],
  ],
  "Last 90 days": [
    ["Apr", 742], ["May", 810], ["Jun", 884], ["Jul", 951],
  ],
  "Last 12 months": [
    ["Q1", 1980], ["Q2", 2340], ["Q3", 2610], ["Q4", 2890],
  ],
};

const enrolmentSeries = {
  "Last 30 days": [
    ["Jun 25", 41200], ["Jul 1", 42100], ["Jul 7", 43050], ["Jul 13", 44200],
    ["Jul 19", 45100], ["Jul 24", 46280],
  ],
  "Last 90 days": [
    ["Apr", 36800], ["May", 39400], ["Jun", 42600], ["Jul", 46280],
  ],
  "Last 12 months": [
    ["Aug", 18400], ["Oct", 23100], ["Dec", 28900], ["Feb", 33600], ["Apr", 38200], ["Jul", 46280],
  ],
};

const toPoints = (rows) => rows.map(([label, value]) => ({ label, value }));
const toBars = (rows) => rows.map(([label, value]) => ({ label, value }));

/** Top cities by number of registered centers, straight from the centers data. */
const cityTotals = daycareCenters.reduce((acc, center) => {
  acc[center.city] = (acc[center.city] || 0) + 1;
  return acc;
}, {});

export const topCitiesReport = Object.entries(cityTotals)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6)
  .map(([city, count]) => ({ id: city, label: city, value: count }));

export const acquisitionFunnel = [
  { id: "signups", label: "Signed up on the daycare app", value: 1846 },
  { id: "submitted", label: "Completed onboarding form", value: 1512 },
  { id: "reviewed", label: "Reached a reviewer", value: 1327 },
  { id: "approved", label: "Approved and listed", value: centerCounts.verified },
];

export const planMix = [
  {
    id: "premium",
    label: "Premium",
    value: String(daycareCenters.filter((c) => c.plan.name === "Premium").length),
    share: Math.round(
      (daycareCenters.filter((c) => c.plan.name === "Premium").length / daycareCenters.length) * 100
    ),
    color: "var(--brand-600)",
  },
  {
    id: "basic",
    label: "Basic",
    value: String(daycareCenters.filter((c) => c.plan.name === "Basic").length),
    share: Math.round(
      (daycareCenters.filter((c) => c.plan.name === "Basic").length / daycareCenters.length) * 100
    ),
    color: "var(--info)",
  },
];

export const churnBars = [
  { label: "Feb", value: 18 },
  { label: "Mar", value: 22 },
  { label: "Apr", value: 17 },
  { label: "May", value: 24 },
  { label: "Jun", value: 20 },
  { label: "Jul", value: 16 },
];

export const reportHeadline = [
  {
    id: "revenue",
    label: "Platform Revenue",
    value: platformMRR + commissionMRR,
    note: "16% vs last month",
    direction: "up",
    tone: "brand",
    icon: "trendUp",
    currency: true,
  },
  {
    id: "mrr",
    label: "Listing Plan MRR",
    value: platformMRR,
    note: `${centerPlanCounts.active.toLocaleString("en-IN")} active plans`,
    tone: "success",
    icon: "card",
    currency: true,
  },
  {
    id: "gmv",
    label: "Parent Payments (GMV)",
    value: parentGMV,
    note: `${parentSubscriptionCounts.active.toLocaleString("en-IN")} active subscriptions`,
    tone: "info",
    icon: "receipt",
    currency: true,
  },
  {
    id: "commission",
    label: "Commission Earned",
    value: invoiceSummary.commissionEarned,
    note: "8% of collected fees",
    direction: "up",
    tone: "warning",
    icon: "zap",
    currency: true,
  },
];

export function getReportData(range) {
  const revenue = revenueSeries[range];
  return {
    revenue: {
      points: toPoints(revenue.points),
      ticks: revenue.ticks,
      labels: revenue.labels,
    },
    verifications: toBars(verificationSeries[range]),
    enrolment: toPoints(enrolmentSeries[range]),
  };
}
