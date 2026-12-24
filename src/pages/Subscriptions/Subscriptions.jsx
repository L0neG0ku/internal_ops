import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import StatTiles from "../../components/ui/StatTiles/StatTiles.jsx";
import Tabs from "../../components/ui/Tabs/Tabs.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import Badge from "../../components/ui/Badge/Badge.jsx";
import DataTable from "../../components/ui/DataTable/DataTable.jsx";
import Pagination from "../../components/ui/Pagination/Pagination.jsx";
import StatusPill from "../../components/ui/StatusPill/StatusPill.jsx";
import EmptyState from "../../components/ui/EmptyState/EmptyState.jsx";
import SearchInput from "../../components/ui/SearchInput/SearchInput.jsx";
import Toggle from "../../components/ui/Toggle/Toggle.jsx";
import Icon from "../../icons/Icon.jsx";
import { ErrorState } from "../../components/ui/LoadState/LoadState.jsx";
import PlanEditor from "../../components/subscriptions/PlanEditor.jsx";
import AssignPlan from "../../components/subscriptions/AssignPlan.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import useAuth from "../../hooks/useAuth.js";
import * as ops from "../../api/ops.js";
import { formatPaise } from "../../utils/format.js";
import { formatIso, humanEnum } from "../../lib/mappers.js";
import "./Subscriptions.css";

/**
 * Two kinds of money, deliberately never added together.
 *
 *   centre -> Kribble   listing plans. New, and nothing collects on them:
 *                       there is no payment rail for centre-to-Kribble
 *                       money, so a subscription records what a centre is
 *                       on, not a transaction that happened.
 *   centre -> parent    invoices and payments. Real, running, and the only
 *                       money that has ever actually moved.
 *
 * Keeping them apart is why this screen was confusing on mock data. A single
 * "revenue" figure mixing a listing fee Kribble has never invoiced with fees
 * a daycare collected from a family would be the most misleading number on
 * the platform.
 *
 * **The prices are not in this code.** A plan is a row — name it, price it,
 * set its interval. What Kribble charges is a decision that will change
 * several times before it settles, and a pricing model baked into the
 * frontend turns every change into a deploy.
 */

const PER_PAGE = 20;

const plain = (value) => Number(value || 0).toLocaleString("en-IN");

const INTERVAL_SUFFIX = { MONTHLY: "/mo", QUARTERLY: "/qtr", YEARLY: "/yr" };

export default function Subscriptions() {
  const { can } = useAuth();
  const canEdit = can("manageStaff");

  const [tab, setTab] = useState("plans");
  const [editing, setEditing] = useState(null);
  const [assigning, setAssigning] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);

  const { data: summary, reload: reloadSummary } = useApiResource(
    (signal) => ops.billingSummary({ signal }),
    []
  );

  const {
    data: plans,
    loading: plansLoading,
    error: plansError,
    reload: reloadPlans,
  } = useApiResource((signal) => ops.listPlans({ signal }), []);

  const subParams = useMemo(
    () => ({ page, per_page: PER_PAGE, ...(query ? { q: query } : {}) }),
    [page, query]
  );
  const {
    data: subs,
    meta: subsMeta,
    error: subsError,
    reload: reloadSubs,
  } = useApiResource(
    (signal) => ops.listSubscriptions(subParams, { signal }),
    [JSON.stringify(subParams), tab === "centres"]
  );

  const invoiceParams = useMemo(
    () => ({ page, per_page: PER_PAGE, ...(query ? { q: query } : {}) }),
    [page, query]
  );
  const {
    data: invoices,
    meta: invoicesMeta,
    error: invoicesError,
    reload: reloadInvoices,
  } = useApiResource(
    (signal) => ops.listOpsInvoices(invoiceParams, { signal }),
    [JSON.stringify(invoiceParams), tab === "invoices"]
  );

  const refresh = () => {
    reloadSummary();
    reloadPlans();
    reloadSubs();
  };

  const run = async (action, message) => {
    setBusy(true);
    try {
      await action();
      refresh();
      if (message) toast.success(message);
    } catch (caught) {
      toast.error(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const tiles = useMemo(() => {
    if (!summary) return [];
    return [
      {
        id: "mrr",
        label: "Listing Revenue / mo",
        value: formatPaise(summary.listing_mrr_paise),
        note: `${plain(summary.paying_centres)} paying · ${plain(
          summary.trialing_centres
        )} on trial`,
        tone: "brand",
        icon: "card",
      },
      {
        id: "unassigned",
        // The number that actually decides listing revenue.
        label: "Live, No Plan",
        value: plain(summary.centres_without_a_plan),
        note: "published centres nobody has priced",
        tone: summary.centres_without_a_plan ? "warning" : "success",
        icon: "building",
      },
      {
        id: "collected",
        label: "Fees Collected",
        value: formatPaise(summary.collected_paise),
        note: "by centres, from families",
        tone: "info",
        icon: "receipt",
      },
      {
        id: "commission",
        label: `Commission at ${summary.commission_percent}%`,
        value: formatPaise(summary.commission_paise),
        // Said plainly, because it is the number most likely to be misread.
        note: "a projection — nothing is deducted",
        tone: "success",
        icon: "zap",
      },
      {
        id: "overdue",
        label: "Overdue",
        value: formatPaise(summary.overdue_paise),
        note: `${plain(summary.overdue_count)} invoices past due`,
        tone: summary.overdue_count ? "danger" : "success",
        icon: "alertCircle",
      },
    ];
  }, [summary]);

  const tabs = [
    { id: "plans", label: "Listing Plans", count: plans?.length ?? 0 },
    { id: "centres", label: "Centres on a Plan", count: subsMeta?.total ?? 0 },
    { id: "invoices", label: "Invoices", count: invoicesMeta?.total ?? 0 },
  ];

  // --- Plans ---------------------------------------------------------------
  const planCards = () => {
    if (plansError) return <ErrorState error={plansError} onRetry={reloadPlans} />;
    if (!plans && plansLoading) return <p className="subs__loading">Loading…</p>;
    if (!plans?.length) {
      return (
        <EmptyState
          icon="card"
          title="No listing plans yet"
          description="Nothing records what Kribble charges a centre. Create a plan and the price becomes data you can change from here — no deploy, no code."
          action={
            canEdit ? (
              <Button variant="primary" size="sm" icon="plus" onClick={() => setEditing({})}>
                Create the first plan
              </Button>
            ) : null
          }
        />
      );
    }

    return (
      <div className="subs__plans">
        {plans.map((plan) => (
          <article key={plan.id} className={`subs__plan${plan.is_active ? "" : " is-retired"}`}>
            <header>
              <h3>{plan.name}</h3>
              {plan.is_active ? null : <Badge tone="neutral" size="sm">Retired</Badge>}
            </header>

            <p className="subs__price">
              {formatPaise(plan.price_paise)}
              <span>{INTERVAL_SUFFIX[plan.interval] || ""}</span>
            </p>

            {plan.description ? <p className="subs__plan-desc">{plan.description}</p> : null}

            {plan.features?.length ? (
              <ul className="subs__features">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Icon name="checkCircle" size={13} /> {feature}
                  </li>
                ))}
              </ul>
            ) : null}

            <footer>
              <span className="subs__plan-count">
                {plan.centres ? `${plain(plan.centres)} centre${plan.centres === 1 ? "" : "s"}` : "No centres yet"}
              </span>
              {canEdit ? (
                <Button size="sm" variant="secondary" onClick={() => setEditing(plan)}>
                  Edit
                </Button>
              ) : null}
            </footer>
          </article>
        ))}
      </div>
    );
  };

  // --- Centres on a plan ---------------------------------------------------
  const subColumns = [
    {
      key: "centre",
      header: "Centre",
      width: 260,
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.daycare_name}</strong>
          <small>
            {row.daycare_public_id}
            {row.city ? ` · ${row.city}` : ""}
          </small>
        </span>
      ),
    },
    { key: "plan", header: "Plan", render: (row) => <span>{row.plan_name}</span> },
    {
      key: "price",
      header: "Pays",
      render: (row) => (
        <span className="cell-stack">
          <strong>
            {formatPaise(row.effective_price_paise)}
            {INTERVAL_SUFFIX[row.interval] || ""}
          </strong>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusPill status={humanEnum(row.status)} />,
    },
    {
      key: "renews",
      header: "Renews",
      render: (row) => (
        <span className="cell-muted">{row.renews_on ? formatIso(row.renews_on) : "—"}</span>
      ),
    },
    {
      key: "auto",
      header: "Auto-renew",
      align: "right",
      render: (row) => (
        <Toggle
          checked={row.auto_renew}
          disabled={!canEdit || busy}
          onChange={(next) =>
            run(() => ops.setAutoRenew(row.id, next), next ? "Auto-renew on." : "Auto-renew off.")
          }
        />
      ),
    },
  ];

  // --- Invoices ------------------------------------------------------------
  const invoiceColumns = [
    {
      key: "centre",
      header: "Centre",
      width: 240,
      render: (row) => <strong>{row.daycare_name}</strong>,
    },
    {
      key: "child",
      header: "Child",
      render: (row) => <span className="cell-muted">{row.child_name || "—"}</span>,
    },
    {
      key: "period",
      header: "Period",
      render: (row) => (
        <span className="cell-muted">
          {formatIso(row.period_start)} – {formatIso(row.period_end)}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => <strong>{formatPaise(row.amount_paise)}</strong>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusPill status={humanEnum(row.status)} />,
    },
    {
      key: "due",
      header: "Due",
      render: (row) => <span className="cell-muted">{formatIso(row.due_date)}</span>,
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Subscriptions & Billing"
        subtitle="What centres pay Kribble, and what families pay centres. Two different things."
        actions={
          canEdit && tab === "plans" ? (
            <Button variant="primary" icon="plus" onClick={() => setEditing({})}>
              New plan
            </Button>
          ) : canEdit && tab === "centres" ? (
            <Button
              variant="primary"
              icon="plus"
              disabled={!plans?.length}
              onClick={() => setAssigning(true)}
            >
              Put a centre on a plan
            </Button>
          ) : undefined
        }
      />

      <StatTiles tiles={tiles} />

      <Tabs
        tabs={tabs}
        active={tab}
        onChange={(next) => {
          setTab(next);
          setPage(1);
          setQuery("");
        }}
      />

      {tab === "plans" ? <Card>{planCards()}</Card> : null}

      {tab === "centres" ? (
        <Card>
          <SearchInput
            value={query}
            onChange={(next) => {
              setQuery(next);
              setPage(1);
            }}
            placeholder="Search by centre name or ID…"
          />
          {subsError ? (
            <ErrorState error={subsError} onRetry={reloadSubs} />
          ) : (
            <>
              <DataTable
                columns={subColumns}
                rows={subs || []}
                minWidth={980}
                emptyState={
                  <EmptyState
                    icon="building"
                    title="No centre is on a plan yet"
                    description={
                      plans?.length
                        ? "Every published centre is counted under 'Live, No Plan' above until you put it on one."
                        : "Create a listing plan first, then put centres on it."
                    }
                    action={
                      canEdit && plans?.length ? (
                        <Button
                          variant="primary"
                          size="sm"
                          icon="plus"
                          onClick={() => setAssigning(true)}
                        >
                          Put a centre on a plan
                        </Button>
                      ) : null
                    }
                  />
                }
              />
              <Pagination
                page={page}
                pageSize={PER_PAGE}
                total={subsMeta?.total ?? 0}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
      ) : null}

      {tab === "invoices" ? (
        <Card>
          <SearchInput
            value={query}
            onChange={(next) => {
              setQuery(next);
              setPage(1);
            }}
            placeholder="Search by centre name or ID…"
          />
          {invoicesError ? (
            <ErrorState error={invoicesError} onRetry={reloadInvoices} />
          ) : (
            <>
              <DataTable
                columns={invoiceColumns}
                rows={invoices || []}
                minWidth={980}
                emptyState={
                  <EmptyState
                    icon="receipt"
                    title="No invoices yet"
                    description="These are invoices centres raise against families. They appear here as centres start billing."
                  />
                }
              />
              <Pagination
                page={page}
                pageSize={PER_PAGE}
                total={invoicesMeta?.total ?? 0}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
      ) : null}

      {assigning ? (
        <AssignPlan
          plans={(plans || []).filter((p) => p.is_active)}
          onClose={() => setAssigning(false)}
          onSaved={() => {
            setAssigning(false);
            refresh();
            toast.success("Centre put on a plan.");
          }}
          onError={(message) => toast.error(message)}
        />
      ) : null}

      {editing ? (
        <PlanEditor
          plan={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refresh();
          }}
          onError={(message) => toast.error(message)}
        />
      ) : null}
    </div>
  );
}
