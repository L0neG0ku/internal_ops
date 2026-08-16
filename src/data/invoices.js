import { TODAY, addDays, formatDate } from "../utils/date.js";
import { createRandom } from "./pools.js";
import { centerPlans } from "./centerPlans.js";
import { parentSubscriptions } from "./parentSubscriptions.js";
import { COMMISSION_RATE } from "./settings.js";

/**
 * Billing events for both streams. Exactly five invoices sit in "Pending"
 * totalling ₹18,500, which is what the dashboard's Pending Payments tile shows.
 */
const PENDING_AMOUNTS = [4500, 4200, 3800, 3200, 2800];

function generate() {
  const random = createRandom(555111);
  const rows = [];

  // Parent fee invoices
  parentSubscriptions.slice(0, 620).forEach((sub, index) => {
    const issuedDaysAgo = index % 90;
    const roll = random();
    const status =
      sub.status === "Past Due" && roll < 0.6
        ? "Overdue"
        : roll < 0.04
          ? "Failed"
          : roll < 0.06
            ? "Refunded"
            : "Paid";

    rows.push({
      id: `INV-${2400 - index}`,
      type: "Parent Fee",
      payer: sub.parent.name,
      payerInitials: sub.parent.initials,
      payerTone: sub.parent.tone,
      payerType: "Parent",
      centerId: sub.centerId,
      centerName: sub.centerName,
      logo: sub.logo,
      amount: sub.amount,
      commission: Math.round(sub.amount * COMMISSION_RATE),
      cycle: sub.cycle,
      status,
      issuedOn: formatDate(addDays(TODAY, -issuedDaysAgo)),
      dueOn: formatDate(addDays(TODAY, -issuedDaysAgo + 7)),
      sortKey: issuedDaysAgo,
    });
  });

  // Listing plan invoices
  centerPlans.slice(0, 300).forEach((plan, index) => {
    const issuedDaysAgo = index % 75;
    const roll = random();
    const status = plan.status === "Past Due" && roll < 0.7 ? "Overdue" : roll < 0.03 ? "Failed" : "Paid";

    rows.push({
      id: `INV-${1780 - index}`,
      type: "Center Plan",
      payer: plan.centerName,
      payerInitials: plan.owner.initials,
      payerTone: plan.logo.tone,
      payerType: "Daycare",
      centerId: plan.centerId,
      centerName: plan.centerName,
      logo: plan.logo,
      amount: plan.amount,
      commission: 0,
      cycle: plan.cycle,
      status,
      issuedOn: formatDate(addDays(TODAY, -issuedDaysAgo)),
      dueOn: formatDate(addDays(TODAY, -issuedDaysAgo + 5)),
      sortKey: issuedDaysAgo,
    });
  });

  // The five outstanding parent payments the dashboard calls out
  PENDING_AMOUNTS.forEach((amount, index) => {
    const sub = parentSubscriptions[index * 7];
    rows.push({
      id: `INV-${2500 + index}`,
      type: "Parent Fee",
      payer: sub.parent.name,
      payerInitials: sub.parent.initials,
      payerTone: sub.parent.tone,
      payerType: "Parent",
      centerId: sub.centerId,
      centerName: sub.centerName,
      logo: sub.logo,
      amount,
      commission: Math.round(amount * COMMISSION_RATE),
      cycle: sub.cycle,
      status: "Pending",
      issuedOn: formatDate(addDays(TODAY, -index)),
      dueOn: formatDate(addDays(TODAY, 7 - index)),
      sortKey: -1 - index,
    });
  });

  return rows.sort((a, b) => a.sortKey - b.sortKey);
}

export const invoices = generate();

const sumOf = (status) =>
  invoices.filter((row) => row.status === status).reduce((sum, row) => sum + row.amount, 0);

const countOf = (status) => invoices.filter((row) => row.status === status).length;

export const invoiceSummary = {
  pendingAmount: sumOf("Pending"),
  pendingCount: countOf("Pending"),
  overdueAmount: sumOf("Overdue"),
  overdueCount: countOf("Overdue"),
  paidAmount: sumOf("Paid"),
  commissionEarned: invoices
    .filter((row) => row.status === "Paid")
    .reduce((sum, row) => sum + row.commission, 0),
};

export const invoiceStatusOptions = ["All Status", "Paid", "Pending", "Overdue", "Failed", "Refunded"];
export const invoiceTypeOptions = ["All Types", "Parent Fee", "Center Plan"];
