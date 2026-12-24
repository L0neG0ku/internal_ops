import StatCard from "../StatCard/StatCard.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { formatPaise } from "../../../utils/format.js";
import "./StatCardsRow.css";

/** The five headline numbers. All five are counted; none is sample data. */
export default function StatCardsRow() {
  const { data: centres, loading: centresLoading } = useApiResource(
    (signal) => ops.daycareStats({ signal }),
    []
  );

  const { data: tickets, loading: ticketsLoading } = useApiResource(
    (signal) => ops.ticketStats({ signal }),
    []
  );

  const { data: billing, loading: billingLoading } = useApiResource(
    (signal) => ops.billingSummary({ signal }),
    []
  );
  const { data: queue, loading: queueLoading } = useApiResource(
    (signal) => ops.verificationStats({ signal }),
    []
  );

  const cards = [
    {
      id: "centers",
      label: "Total Daycare Centers",
      value: centres ? centres.total.toLocaleString("en-IN") : "—",
      delta: centres ? `${centres.published} published` : "loading",
      direction: "flat",
      tone: "brand",
      icon: "building",
      loading: centresLoading && !centres,
    },
    {
      id: "verifications",
      label: "Pending Verifications",
      value: queue ? String(queue.pending) : "—",
      delta: queue ? `${queue.unassigned} unassigned` : "loading",
      direction: queue && queue.unassigned > 0 ? "up" : "flat",
      tone: "warning",
      icon: "fileText",
      loading: queueLoading && !queue,
    },
    {
      id: "in-review",
      label: "In Review",
      value: queue ? String(queue.in_review) : "—",
      delta: queue ? `avg wait ${queue.average_waiting_days} d` : "loading",
      direction: "flat",
      tone: "info",
      icon: "eye",
      loading: queueLoading && !queue,
    },
    {
      id: "tickets",
      label: "Open Support Tickets",
      value: String(tickets?.open ?? 0),
      // The number that needs acting on, not just the total.
      delta: tickets?.awaiting_first_reply
        ? `${tickets.awaiting_first_reply} awaiting a first reply`
        : "all answered",
      direction: "flat",
      tone: tickets?.awaiting_first_reply ? "warning" : "success",
      icon: "headset",
      loading: ticketsLoading && !tickets,
    },
    {
      id: "payments",
      label: "Unpaid Invoices",
      value: formatPaise(billing?.outstanding_paise ?? 0),
      // Overdue is the part that needs chasing; outstanding alone includes
      // invoices that are simply not due yet.
      delta: billing?.overdue_count
        ? `${billing.overdue_count} overdue`
        : "none overdue",
      direction: "flat",
      tone: billing?.overdue_count ? "danger" : "success",
      icon: "receipt",
      loading: billingLoading && !billing,
    },
  ];

  return (
    <div className="stat-cards-row">
      {cards.map((card) => (
        <StatCard key={card.id} {...card} />
      ))}
    </div>
  );
}
