import { useState } from "react";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import StatTiles from "../../components/ui/StatTiles/StatTiles.jsx";
import Tabs from "../../components/ui/Tabs/Tabs.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import CenterPlansTable from "../../components/subscriptions/CenterPlansTable.jsx";
import ParentSubscriptionsTable from "../../components/subscriptions/ParentSubscriptionsTable.jsx";
import InvoicesTable from "../../components/subscriptions/InvoicesTable.jsx";
import { formatCurrency } from "../../utils/format.js";
import { centerPlanCounts, centerPlans, platformMRR } from "../../data/centerPlans.js";
import {
  commissionMRR,
  parentGMV,
  parentSubscriptionCounts,
  parentSubscriptions,
} from "../../data/parentSubscriptions.js";
import { invoiceSummary, invoices } from "../../data/invoices.js";
import "./Subscriptions.css";

const tiles = [
  {
    id: "mrr",
    label: "Listing Plan MRR",
    value: formatCurrency(platformMRR),
    note: `${centerPlanCounts.active.toLocaleString("en-IN")} active plans`,
    direction: "up",
    tone: "brand",
    icon: "card",
  },
  {
    id: "gmv",
    label: "Parent Payments / mo",
    value: formatCurrency(parentGMV),
    note: `${parentSubscriptionCounts.active.toLocaleString("en-IN")} active subscriptions`,
    tone: "info",
    icon: "receipt",
  },
  {
    id: "commission",
    label: "Commission / mo",
    value: formatCurrency(commissionMRR),
    note: "8% of collected fees",
    direction: "up",
    tone: "success",
    icon: "zap",
  },
  {
    id: "expiring",
    label: "Expiring in 30 days",
    value: String(centerPlanCounts.expiring),
    note: "listing plans up for renewal",
    tone: "warning",
    icon: "clock",
  },
  {
    id: "overdue",
    label: "Past Due",
    value: formatCurrency(invoiceSummary.overdueAmount),
    note: `${invoiceSummary.overdueCount} overdue invoices`,
    direction: "down",
    tone: "danger",
    icon: "alertCircle",
  },
];

export default function Subscriptions() {
  const [tab, setTab] = useState("plans");
  const [plans, setPlans] = useState(centerPlans);

  const toggleAutoRenew = (id) =>
    setPlans((current) =>
      current.map((row) => (row.id === id ? { ...row, autoRenew: !row.autoRenew } : row))
    );

  const tabs = [
    { id: "plans", label: "Center Plans", count: centerPlanCounts.total },
    { id: "parents", label: "Parent Subscriptions", count: parentSubscriptionCounts.total },
    { id: "invoices", label: "Invoices", count: invoices.length },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Subscriptions & Billing"
        subtitle="Listing plans paid by daycare centers, and fees parents pay through the app."
        actions={
          <>
            <Button icon="upload">Export</Button>
            <Button variant="primary" icon="plus">
              Create Invoice
            </Button>
          </>
        }
      />

      <StatTiles tiles={tiles} />

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {tab === "plans" ? <CenterPlansTable rows={plans} onToggleAutoRenew={toggleAutoRenew} /> : null}
      {tab === "parents" ? <ParentSubscriptionsTable rows={parentSubscriptions} /> : null}
      {tab === "invoices" ? <InvoicesTable rows={invoices} /> : null}
    </div>
  );
}
