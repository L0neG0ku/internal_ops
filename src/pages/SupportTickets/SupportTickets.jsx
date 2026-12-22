import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import StatTiles from "../../components/ui/StatTiles/StatTiles.jsx";
import FilterBar from "../../components/ui/FilterBar/FilterBar.jsx";
import DataTable from "../../components/ui/DataTable/DataTable.jsx";
import Pagination from "../../components/ui/Pagination/Pagination.jsx";
import StatusPill from "../../components/ui/StatusPill/StatusPill.jsx";
import EntityCell from "../../components/ui/EntityCell/EntityCell.jsx";
import EmptyState from "../../components/ui/EmptyState/EmptyState.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import Badge from "../../components/ui/Badge/Badge.jsx";
import Avatar from "../../components/ui/Avatar/Avatar.jsx";
import { ErrorState, TableSkeleton } from "../../components/ui/LoadState/LoadState.jsx";
import TicketDrawer from "../../components/tickets/TicketDrawer/TicketDrawer.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import useServerTable from "../../hooks/useServerTable.js";
import useAuth from "../../hooks/useAuth.js";
import * as ops from "../../api/ops.js";
import {
  mapReviewer,
  mapTicket,
  ticketCategoryValue,
  ticketPriorityValue,
  ticketStatusValue,
} from "../../lib/mappers.js";
import "./SupportTickets.css";

/**
 * The support queue, on the real API.
 *
 * This screen used to run on `src/data/tickets.js` — 240 generated tickets
 * with a working drawer and no table behind it. The shape it assumed was
 * close enough that the columns survived the move; what changed is that the
 * filtering now happens in Postgres (`useServerTable`, not
 * `useTableControls`), because a support queue is the one table that only
 * ever grows.
 *
 * Two of the old mock tiles are gone rather than reimplemented:
 * "Resolved Today" and "Avg. First Response" both needed a time window the
 * stats endpoint does not compute, and inventing them here would mean the
 * number on screen was arithmetic nobody could check. "Awaiting first reply"
 * replaces them, which is the number a support team actually acts on.
 */

const STATUS_FILTER = [
  "All Status",
  "Open",
  "In Progress",
  "Waiting for Response",
  "Resolved",
  "Closed",
];

const PRIORITY_FILTER = ["All Priorities", "Urgent", "High", "Medium", "Low"];

const CATEGORY_FILTER = [
  "All Categories",
  "Verification",
  "Payments",
  "Account",
  "Technical",
  "Parent Complaint",
  "Other",
];

export default function SupportTickets() {
  const { can } = useAuth();
  const canWork = can("support");
  const [activeId, setActiveId] = useState(null);

  // --- Agents, for the assignee filter and the drawer's dropdown ------------
  const { data: agentRows } = useApiResource(
    (signal) => ops.listSupportAgents({ signal }),
    []
  );
  const agents = useMemo(() => (agentRows || []).map(mapReviewer), [agentRows]);

  const assigneeOptions = useMemo(
    () => ["All Assignees", "Assigned to me", "Unassigned", ...agents.map((a) => a.name)],
    [agents]
  );

  // --- Filters --------------------------------------------------------------
  const filterDefs = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        param: "status",
        options: STATUS_FILTER,
        toParam: ticketStatusValue,
      },
      {
        key: "priority",
        label: "Priority",
        param: "priority",
        options: PRIORITY_FILTER,
        toParam: ticketPriorityValue,
      },
      {
        key: "category",
        label: "Category",
        param: "category",
        options: CATEGORY_FILTER,
        toParam: ticketCategoryValue,
      },
      {
        key: "assignee",
        label: "Assignee",
        param: "assigned_to",
        options: assigneeOptions,
        toParam: (value) => {
          if (value === "Assigned to me") return "me";
          if (value === "Unassigned") return "unassigned";
          return agents.find((item) => item.name === value)?.id ?? null;
        },
      },
    ],
    [assigneeOptions, agents]
  );

  const table = useServerTable({ filterDefs, initialPageSize: 10 });

  // --- Data -----------------------------------------------------------------
  const {
    data: ticketRows,
    meta,
    loading,
    error,
    reload: reloadQueue,
  } = useApiResource((signal) => ops.listTickets(table.params, { signal }), [table.paramsKey]);

  const { data: stats, reload: reloadStats } = useApiResource(
    (signal) => ops.ticketStats({ signal }),
    []
  );

  const rows = useMemo(() => (ticketRows || []).map(mapTicket), [ticketRows]);
  const total = meta?.total ?? rows.length;

  /** Anything done to a ticket changes both the queue and the tiles. */
  const refreshAll = useCallback(() => {
    reloadQueue();
    reloadStats();
  }, [reloadQueue, reloadStats]);

  const tiles = useMemo(() => {
    if (!stats) return [];
    return [
      {
        id: "open",
        label: "Open Tickets",
        value: String(stats.open),
        note: `${stats.unassigned} unassigned`,
        tone: "warning",
        icon: "inbox",
      },
      {
        id: "progress",
        label: "In Progress",
        value: String(stats.in_progress),
        note: `${stats.assigned_to_me} assigned to you`,
        tone: "info",
        icon: "refresh",
      },
      {
        id: "waiting",
        label: "Waiting for Response",
        value: String(stats.waiting_for_response),
        note: "awaiting the requester",
        tone: "brand",
        icon: "clock",
      },
      {
        id: "resolved",
        label: "Resolved",
        value: String(stats.resolved),
        note: `${stats.closed} closed`,
        tone: "success",
        icon: "checkCircle",
      },
      {
        // The one that matters: a ticket nobody has answered.
        id: "unanswered",
        label: "Awaiting First Reply",
        value: String(stats.awaiting_first_reply),
        note: stats.awaiting_first_reply ? "nobody has replied yet" : "all answered",
        tone: stats.awaiting_first_reply ? "danger" : "success",
        icon: "message",
      },
    ];
  }, [stats]);

  const columns = [
    {
      key: "ticket",
      header: "Ticket",
      width: 280,
      render: (row) => (
        <span className="cell-stack">
          <strong className="tickets__subject">{row.subject}</strong>
          <small>{row.publicId}</small>
        </span>
      ),
    },
    {
      key: "requester",
      header: "Raised By",
      width: 200,
      render: (row) =>
        row.requester ? (
          <EntityCell
            initials={row.requester.initials}
            tone={row.requester.tone}
            title={row.requester.name}
            subtitle={
              <Badge tone={row.requester.type === "Parent" ? "info" : "brand"} size="sm">
                {row.requester.type}
              </Badge>
            }
          />
        ) : (
          <span className="cell-muted">—</span>
        ),
    },
    {
      key: "center",
      header: "Daycare Center",
      render: (row) => <span className="cell-muted">{row.centerName}</span>,
    },
    {
      key: "category",
      header: "Category",
      render: (row) => <span className="cell-muted">{row.category}</span>,
    },
    { key: "priority", header: "Priority", render: (row) => <StatusPill status={row.priority} /> },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    {
      key: "assignee",
      header: "Assignee",
      render: (row) =>
        row.assignee ? (
          <span className="tickets__assignee">
            <Avatar initials={row.assignee.initials} tone="brand" size={24} />
            {row.assignee.short}
          </span>
        ) : (
          <span className="cell-muted">Unassigned</span>
        ),
    },
    {
      key: "created",
      header: "Created",
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.createdOn.date}</strong>
          <small>{row.createdOn.time}</small>
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      width: 110,
      render: (row) => (
        <span className="cell-actions">
          <Button
            size="sm"
            variant="secondary"
            icon="message"
            onClick={(event) => {
              event.stopPropagation();
              setActiveId(row.id);
            }}
          >
            Open
          </Button>
        </span>
      ),
    },
  ];

  const body = () => {
    if (error) return <ErrorState error={error} onRetry={reloadQueue} />;
    if (loading && !ticketRows) return <TableSkeleton rows={8} />;
    return (
      <>
        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={(row) => setActiveId(row.id)}
          activeRowId={activeId}
          minWidth={1240}
          emptyState={
            <EmptyState
              icon="headset"
              title="No tickets match those filters"
              description="Try a different status, or clear the filters to see the whole queue."
              action={
                <Button variant="secondary" size="sm" icon="rotateCcw" onClick={table.reset}>
                  Reset filters
                </Button>
              }
            />
          }
        />
        <Pagination
          page={table.page}
          pageSize={table.pageSize}
          total={total}
          onPageChange={table.setPage}
          onPageSizeChange={table.setPageSize}
        />
      </>
    );
  };

  return (
    <div className={`page ${activeId ? "page--with-drawer" : ""}`.trim()}>
      <PageHeader
        title="Support Tickets"
        subtitle="Queries raised by daycare centers and by parents using the Kribble app."
      />

      <StatTiles tiles={tiles} />

      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search by ticket number or subject..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <Card>{body()}</Card>

      {activeId ? (
        <TicketDrawer
          ticketId={activeId}
          canWork={canWork}
          agents={agents}
          onClose={() => setActiveId(null)}
          onChanged={refreshAll}
          onDone={(message) => toast.success(message)}
          onError={(message) => toast.error(message)}
        />
      ) : null}
    </div>
  );
}
