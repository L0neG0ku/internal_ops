import { TODAY, addDays, formatDate } from "../utils/date.js";
import { billingCycles, childFirstNames, createRandom, firstNames, lastNames, pick } from "./pools.js";
import { daycareCenters } from "./daycareCenters.js";
import { COMMISSION_RATE } from "./settings.js";

/**
 * Stream 2 — what parents pay their daycare through the Kinderly app.
 * Kinderly keeps a commission on every payment; the rest is paid out.
 */
const PARENT_SUBSCRIPTIONS = 1800;
const statuses = ["Active", "Active", "Active", "Active", "Active", "Paused", "Past Due", "Cancelled"];

function generate() {
  const random = createRandom(31337);
  const liveCenters = daycareCenters.filter(
    (center) => center.status === "Active" && center.verification.status === "Approved"
  );

  return Array.from({ length: PARENT_SUBSCRIPTIONS }, (_, index) => {
    const center = liveCenters[index % liveCenters.length];
    const cycle = billingCycles[Math.floor(random() * billingCycles.length)];
    const monthlyFee = 5500 + Math.round((random() * 7000) / 100) * 100;
    const amount = Math.round((monthlyFee / cycle.perMonth) * cycle.discount);
    const status = statuses[Math.floor(random() * statuses.length)];
    const parent = `${pick(random, firstNames)} ${pick(random, lastNames)}`;

    return {
      id: `PS-${4200 - index}`,
      parent: {
        name: parent,
        email: `${parent.toLowerCase().replace(/[^a-z]/g, "").slice(0, 9)}@gmail.com`,
        initials: parent
          .split(" ")
          .map((part) => part[0])
          .join("")
          .toUpperCase(),
        tone: ["brand", "info", "success", "warning", "pink"][index % 5],
      },
      child: {
        name: `${pick(random, childFirstNames)} ${parent.split(" ")[1]}`,
        age: 2 + Math.floor(random() * 4),
      },
      centerId: center.id,
      centerName: center.name,
      logo: center.logo,
      city: center.city,
      cycle: cycle.label,
      amount,
      monthlyValue: monthlyFee,
      commission: Math.round(amount * COMMISSION_RATE),
      status,
      startedOn: formatDate(addDays(TODAY, -(20 + Math.floor(random() * 400)))),
      nextBilling:
        status === "Cancelled" ? "—" : formatDate(addDays(TODAY, 1 + Math.floor(random() * 30))),
    };
  });
}

export const parentSubscriptions = generate();

const countBy = (status) => parentSubscriptions.filter((row) => row.status === status).length;

export const parentSubscriptionCounts = {
  total: parentSubscriptions.length,
  active: countBy("Active"),
  paused: countBy("Paused"),
  pastDue: countBy("Past Due"),
  cancelled: countBy("Cancelled"),
};

/** Gross monthly value flowing through the platform, and Kinderly's share. */
export const parentGMV = parentSubscriptions
  .filter((row) => row.status === "Active")
  .reduce((sum, row) => sum + row.monthlyValue, 0);

export const commissionMRR = Math.round(parentGMV * COMMISSION_RATE);

export const parentStatusOptions = ["All Status", "Active", "Paused", "Past Due", "Cancelled"];
