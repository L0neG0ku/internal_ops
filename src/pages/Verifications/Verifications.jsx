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
import Avatar from "../../components/ui/Avatar/Avatar.jsx";
import KebabMenu from "../../components/ui/KebabMenu/KebabMenu.jsx";
import { ErrorState, InlineLoader, TableSkeleton } from "../../components/ui/LoadState/LoadState.jsx";
import BulkActionBar from "../../components/verifications/BulkActionBar/BulkActionBar.jsx";
import VerificationDrawer from "../../components/verifications/VerificationDrawer/VerificationDrawer.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import useServerTable from "../../hooks/useServerTable.js";
import useAuth from "../../hooks/useAuth.js";
import * as ops from "../../api/ops.js";
import { mapQueueItem, mapReviewer } from "../../lib/mappers.js";
import "./Verifications.css";

/** Screen label -> the enum the API filters on. */
const STATUS_FILTER = [
  "All Status",
  "Pending",
  "In Review",
  "Changes Requested",
  "Approved",
  "Rejected",
];

const STATUS_VALUES = {
  Pending: "PENDING",
  "In Review": "IN_REVIEW",
  "Changes Requested": "CHANGES_REQUESTED",
  Approved: "APPROVED",
  Rejected: "REJECTED",
};

const SORT_OPTIONS = ["Newest first", "Oldest first"];
const SORT_VALUES = { "Newest first": "-submitted_at", "Oldest first": "submitted_at" };

const rowActions = [
  { id: "view", label: "View details", icon: "eye" },
  { id: "assign", label: "Assign reviewer", icon: "userCheck" },
  { id: "contact", label: "Contact owner", icon: "mail" },
];

export default function Verifications() {
  const { can } = useAuth();
  const canDecide = can("decide");
  const [activeId, setActiveId] = useState(null);

  // --- Reviewers (for the assign dropdown and the reviewer filter) ---------
  const { data: reviewerRows } = useApiResource(
    (signal) => ops.listReviewers({ signal }),
    []
  );
  const reviewers = useMemo(
    () => (reviewerRows || []).map(mapReviewer),
    [reviewerRows]
  );

  const reviewerOptions = useMemo(
    () => ["All Reviewers", "Assigned to me", "Unassigned", ...reviewers.map((r) => r.name)],
    [reviewers]
  );

  // --- Filters --------------------------------------------------------------
  const filterDefs = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        param: "status",
        options: STATUS_FILTER,
        toParam: (value) => STATUS_VALUES[value],
      },
      {
        key: "reviewer",
        label: "Reviewer",
        param: "assigned_to",
        options: reviewerOptions,
        toParam: (value) => {
          if (value === "Assigned to me") return "me";
          if (value === "Unassigned") return "unassigned";
          return reviewers.find((item) => item.name === value)?.id ?? null;
        },
      },
      {
        key: "sort",
        label: "Sort",
        icon: "calendar",
        param: "sort",
        options: SORT_OPTIONS,
        toParam: (value) => SORT_VALUES[value],
      },
    ],
    [reviewerOptions, reviewers]
  );

  const table = useServerTable({ filterDefs, initialPageSize: 10 });

  // --- Data -----------------------------------------------------------------
  const {
    data: queueRows,
    meta,
    loading,
    error,
    reload: reloadQueue,
  } = useApiResource(
    (signal) => ops.listVerifications(table.params, { signal }),
    [table.paramsKey]
  );

  const { data: stats, reload: reloadStats } = useApiResource(
    (signal) => ops.verificationStats({ signal }),
    []
  );

  const rows = useMemo(() => (queueRows || []).map(mapQueueItem), [queueRows]);
  const total = meta?.total ?? rows.length;

  /** Any decision changes both the queue and the KPI tiles. */
  const refreshAll = useCallback(() => {
    reloadQueue();
    reloadStats();
  }, [reloadQueue, reloadStats]);

  const tiles = useMemo(() => {
    if (!stats) return [];
    return [
      {
        id: "pending",
        label: "Pending Reviews",
        value: String(stats.pending),
        note: `${stats.unassigned} unassigned`,
        tone: "warning",
        icon: "clock",
      },
      {
        id: "in-review",
        label: "In Review",
        value: String(stats.in_review),
        note: "being worked on",
        tone: "info",
        icon: "eye",
      },
      {
        id: "changes",
        label: "Changes Requested",
        value: String(stats.changes_requested),
        note: "waiting on owners",
        tone: "brand",
        icon: "message",
      },
      {
        id: "approved",
        label: "Approved",
        value: String(stats.approved),
        note: `${stats.published} published`,
        tone: "success",
        icon: "shieldCheck",
      },
      {
        id: "wait",
        label: "Avg. Wait",
        value: `${stats.average_waiting_days} d`,
        note: `oldest ${stats.oldest_waiting_days} d`,
        direction: stats.oldest_waiting_days > 7 ? "up" : "flat",
        tone: stats.oldest_waiting_days > 7 ? "danger" : "info",
        icon: "clock",
      },
    ];
  }, [stats]);

  // --- Actions --------------------------------------------------------------
  const assignReviewer = useCallback(
    async (requestId, reviewerId) => {
      try {
        await ops.assignReviewer(requestId, reviewerId);
        toast.success("Reviewer assigned.");
        refreshAll();
      } catch (caught) {
        toast.error(caught.message);
      }
    },
    [refreshAll]
  );

  /** Bulk assign — the API takes one request at a time, so fan out here. */
  const bulkAssign = useCallback(
    async (reviewerId) => {
      const ids = table.selectedIds;
      const results = await Promise.allSettled(
        ids.map((id) => ops.assignReviewer(id, reviewerId))
      );
      const failed = results.filter((result) => result.status === "rejected").length;

      if (failed) toast.error(`${ids.length - failed} assigned, ${failed} failed.`);
      else toast.success(`${ids.length} request${ids.length === 1 ? "" : "s"} assigned.`);

      table.clearSelection();
      refreshAll();
    },
    [table, refreshAll]
  );

  const closeDrawer = useCallback(() => setActiveId(null), []);

  const handleDecided = useCallback(
    (message) => {
      if (message) toast.success(message);
      setActiveId(null);
      refreshAll();
    },
    [refreshAll]
  );

  // --- Columns --------------------------------------------------------------
  const columns = [
    {
      key: "center",
      header: "Daycare Center",
      width: 230,
      render: (row) => (
        <EntityCell
          icon={row.logo.icon}
          tone={row.logo.tone}
          title={row.name}
          subtitle={`ID: ${row.centerId}`}
        />
      ),
    },
    {
      key: "owner",
      header: "Owner",
      width: 200,
      render: (row) => (
        <EntityCell
          initials={row.owner.initials}
          tone={row.owner.tone}
          title={row.owner.name}
          subtitle={row.owner.email}
        />
      ),
    },
    { key: "city", header: "City", render: (row) => <span className="cell-muted">{row.city}</span> },
    {
      key: "submitted",
      header: "Submitted On",
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.submittedOn.date}</strong>
          <small>{row.submittedOn.time}</small>
        </span>
      ),
    },
    {
      key: "waiting",
      header: "Waiting",
      render: (row) => (
        <span className={`verifications__wait ${row.waitingDays > 7 ? "is-late" : ""}`.trim()}>
          {row.waitingLabel}
        </span>
      ),
    },
    {
      key: "documents",
      header: "Documents",
      render: (row) => (
        <span className="cell-stack">
          <strong>
            {row.documentsVerified}/{row.documentsTotal} verified
          </strong>
          {row.documentsRejected ? (
            <small className="verifications__doc-flag">{row.documentsRejected} rejected</small>
          ) : (
            <small>{row.documentsPending} pending</small>
          )}
        </span>
      ),
    },
    {
      key: "reviewer",
      header: "Reviewer",
      render: (row) =>
        row.reviewer ? (
          <span className="verifications__reviewer">
            <Avatar initials={row.reviewer.initials} tone={row.reviewer.tone} size={24} />
            {row.reviewer.short}
          </span>
        ) : (
          <span className="cell-muted">Unassigned</span>
        ),
    },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    {
      key: "action",
      header: "Action",
      align: "right",
      width: 130,
      render: (row) => (
        <span className="cell-actions">
          <Button
            size="sm"
            variant="secondary"
            icon="eye"
            onClick={(event) => {
              event.stopPropagation();
              setActiveId(row.id);
            }}
          >
            Review
          </Button>
          <KebabMenu items={rowActions} onSelect={() => setActiveId(row.id)} />
        </span>
      ),
    },
  ];

  // --- Render ---------------------------------------------------------------
  const firstLoad = loading && !queueRows;

  return (
    <div className={`page ${activeId ? "page--with-drawer" : ""}`.trim()}>
      <PageHeader
        title="Verification Center"
        subtitle="Review and manage verification requests from daycare centers."
        actions={
          <Button icon="rotateCcw" onClick={refreshAll} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {tiles.length ? <StatTiles tiles={tiles} /> : null}

      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search daycare name or request ID..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <Card>
        <InlineLoader active={loading && Boolean(queueRows)} />

        {canDecide ? (
          <BulkActionBar
            count={table.selectedIds.length}
            allChecked={rows.length > 0 && rows.every((row) => table.selectedIds.includes(row.id))}
            someChecked={table.selectedIds.length > 0}
            onToggleAll={(checked) => table.toggleAllIn(rows, checked)}
            reviewers={reviewers}
            onAssign={bulkAssign}
            onClear={table.clearSelection}
          />
        ) : null}

        {error ? (
          <ErrorState error={error} onRetry={reloadQueue} />
        ) : firstLoad ? (
          <TableSkeleton rows={6} columns={7} />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={rows}
              selectable={canDecide}
              selectedIds={table.selectedIds}
              onToggleRow={table.toggleRow}
              onToggleAll={(checked) => table.toggleAllIn(rows, checked)}
              onRowClick={(row) => setActiveId(row.id)}
              activeRowId={activeId}
              minWidth={1140}
              emptyState={
                <EmptyState
                  title="No verification requests found"
                  description={
                    table.isDirty
                      ? "Try a different search term or clear the filters to see the full queue."
                      : "Nothing is waiting for review right now."
                  }
                  action={
                    table.isDirty ? (
                      <Button variant="secondary" size="sm" icon="rotateCcw" onClick={table.reset}>
                        Reset filters
                      </Button>
                    ) : null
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
        )}
      </Card>

      {activeId ? (
        <VerificationDrawer
          key={activeId}
          requestId={activeId}
          reviewers={reviewers}
          canDecide={canDecide}
          onClose={closeDrawer}
          onAssign={assignReviewer}
          onDecided={handleDecided}
          onChanged={refreshAll}
        />
      ) : null}
    </div>
  );
}
