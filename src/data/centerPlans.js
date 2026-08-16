import { TODAY, addDays, formatDate } from "../utils/date.js";
import { billingCycles, createRandom } from "./pools.js";
import { daycareCenters } from "./daycareCenters.js";
import { platformPlans } from "./settings.js";

/**
 * Stream 1 — what each daycare pays Kinderly to be listed.
 * One plan per center, so the counts line up with the Centers page.
 */
const cycleWeights = ["monthly", "monthly", "monthly", "monthly", "quarterly", "yearly", "weekly", "daily"];

/**
 * Inactive centers count as cancelled; the rest are dealt exact quantities so
 * the totals match the dashboard donut (1,102 active).
 */
function buildStatusBag(liveCount, random) {
  const bag = [
    ...Array(1102).fill("Active"),
    ...Array(40).fill("Expiring Soon"),
    ...Array(liveCount - 1142).fill("Past Due"),
  ];
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function generate() {
  const random = createRandom(90210);
  const liveCount = daycareCenters.filter((center) => center.status !== "Inactive").length;
  const statusBag = buildStatusBag(liveCount, random);
  let liveIndex = 0;

  return daycareCenters.map((center, index) => {
    const plan = platformPlans.find((item) => item.name === center.plan.name) || platformPlans[0];
    const cycle = billingCycles.find((item) => item.id === cycleWeights[index % cycleWeights.length]);
    const amount = Math.round((plan.monthly / cycle.perMonth) * cycle.discount);
    const status = center.status === "Inactive" ? "Cancelled" : statusBag[liveIndex++];
    const startedDaysAgo = center.joinedDaysAgo + Math.floor(random() * 60);
    const renewsInDays = status === "Expiring Soon" ? 3 + Math.floor(random() * 9) : 8 + Math.floor(random() * 50);

    return {
      id: `SUB-${center.id.split("-")[1]}`,
      centerId: center.id,
      centerName: center.name,
      logo: center.logo,
      city: center.city,
      owner: center.owner,
      plan: plan.name,
      cycle: cycle.label,
      amount,
      monthlyValue: plan.monthly,
      status,
      autoRenew: status !== "Cancelled" && index % 11 !== 0,
      startedOn: formatDate(addDays(TODAY, -startedDaysAgo)),
      renewsOn: status === "Cancelled" ? "—" : formatDate(addDays(TODAY, renewsInDays)),
      renewsInDays: status === "Cancelled" ? null : renewsInDays,
    };
  });
}

export const centerPlans = generate();

const countBy = (status) => centerPlans.filter((row) => row.status === status).length;

export const centerPlanCounts = {
  total: centerPlans.length,
  active: countBy("Active"),
  expiring: countBy("Expiring Soon"),
  pastDue: countBy("Past Due"),
  cancelled: countBy("Cancelled"),
};

/** Monthly recurring revenue from listing plans only. */
export const platformMRR = centerPlans
  .filter((row) => row.status === "Active" || row.status === "Expiring Soon")
  .reduce((sum, row) => sum + row.monthlyValue, 0);

export const centerPlanStatusOptions = [
  "All Status",
  "Active",
  "Expiring Soon",
  "Past Due",
  "Cancelled",
];
