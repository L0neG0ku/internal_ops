import StatCard from "../StatCard/StatCard.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { formatCurrency } from "../../../utils/format.js";
import { invoiceSummary } from "../../../data/invoices.js";
import { ticketCounts } from "../../../data/tickets.js";
import "./StatCardsRow.css";

/**
 * The five headline numbers.
 *
 * Centres and verifications are live. Support tickets and payments are still
 * mock: there is no ticketing or billing API yet, so those two cards carry a
 * "sample" note rather than pretending to be real.
 */
export default function StatCardsRow() {
  const { data: centres, loading: centresLoading } = useApiResource(
    (signal) => ops.daycareStats({ signal }),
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
      value: String(ticketCounts.open),
      delta: "sample data",
      direction: "flat",
      tone: "success",
      icon: "headset",
    },
    {
      id: "payments",
      label: "Pending Payments",
      value: formatCurrency(invoiceSummary.pendingAmount),
      delta: "sample data",
      direction: "flat",
      tone: "danger",
      icon: "receipt",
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
