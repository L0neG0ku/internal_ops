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
import KebabMenu from "../../components/ui/KebabMenu/KebabMenu.jsx";
import { ErrorState, InlineLoader, TableSkeleton } from "../../components/ui/LoadState/LoadState.jsx";
import CenterDrawer from "../../components/centers/CenterDrawer/CenterDrawer.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import useServerTable from "../../hooks/useServerTable.js";
import useAuth from "../../hooks/useAuth.js";
import * as ops from "../../api/ops.js";
import { mapDaycareRow } from "../../lib/mappers.js";
import "./DaycareCenters.css";

const STATUS_OPTIONS = [
  "All Status",
  "Draft",
  "Submitted",
  "In Review",
  "Changes Requested",
  "Approved",
  "Rejected",
  "Published",
  "Suspended",
];

const STATUS_VALUES = {
  Draft: "DRAFT",
  Submitted: "SUBMITTED",
  "In Review": "IN_REVIEW",
  "Changes Requested": "CHANGES_REQUESTED",
  Approved: "APPROVED",
  Rejected: "REJECTED",
  Published: "PUBLISHED",
  Suspended: "SUSPENDED",
};

const VERIFICATION_OPTIONS = [
  "All Verification",
  "Pending",
  "In Review",
  "Changes Requested",
  "Approved",
  "Rejected",
];

const VERIFICATION_VALUES = {
  Pending: "PENDING",
  "In Review": "IN_REVIEW",
  "Changes Requested": "CHANGES_REQUESTED",
  Approved: "APPROVED",
  Rejected: "REJECTED",
};

const LISTING_OPTIONS = ["All Listings", "Published", "Not listed"];
const SORT_OPTIONS = ["Newest first", "Oldest first", "Name A–Z"];
const SORT_VALUES = {
  "Newest first": "-created_at",
  "Oldest first": "created_at",
  "Name A–Z": "display_name",
};

const rowActions = [
  { id: "view", label: "View profile", icon: "eye" },
  { id: "verification", label: "Open verification", icon: "shieldCheck" },
  { id: "message", label: "Message owner", icon: "mail" },
];

export default function DaycareCenters() {
  const { can } = useAuth();
  const canDecide = can("decide");
  const [activeId, setActiveId] = useState(null);

  const filterDefs = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        param: "status",
        options: STATUS_OPTIONS,
        toParam: (value) => STATUS_VALUES[value],
      },
      {
        key: "verification",
        label: "Verification",
        param: "verification_status",
        options: VERIFICATION_OPTIONS,
        toParam: (value) => VERIFICATION_VALUES[value],
      },
      {
        key: "listing",
        label: "Listing",
        param: "published",
        options: LISTING_OPTIONS,
        toParam: (value) => (value === "Published" ? "true" : "false"),
      },
      {
        key: "sort",
        label: "Sort",
        icon: "sliders",
        param: "sort",
        options: SORT_OPTIONS,
        toParam: (value) => SORT_VALUES[value],
      },
    ],
    []
  );

  const table = useServerTable({ filterDefs, initialPageSize: 10 });

  const { data, meta, loading, error, reload } = useApiResource(
    (signal) => ops.listDaycares(table.params, { signal }),
    [table.paramsKey]
  );

  const { data: stats, reload: reloadStats } = useApiResource(
    (signal) => ops.daycareStats({ signal }),
    []
  );

  const centers = useMemo(() => (data || []).map(mapDaycareRow), [data]);
  const total = meta?.total ?? centers.length;

  const refreshAll = useCallback(() => {
    reload();
    reloadStats();
  }, [reload, reloadStats]);

  const tiles = useMemo(() => {
    if (!stats) return [];
    return [
      { id: "total", label: "Total Centres", value: String(stats.total), note: "registered", tone: "brand", icon: "building" },
      { id: "published", label: "Published", value: String(stats.published), note: "live for parents", tone: "success", icon: "shieldCheck" },
      { id: "approved", label: "Approved", value: String(stats.approved), note: "not yet listed", tone: "info", icon: "checkCircle" },
      { id: "pending", label: "Awaiting Decision", value: String(stats.awaiting_decision), note: "in the queue", tone: "warning", icon: "clock" },
      { id: "draft", label: "Drafts", value: String(stats.draft), note: `${stats.suspended} suspended`, tone: "neutral", icon: "fileText" },
    ];
  }, [stats]);

  // --- Listing actions ------------------------------------------------------
  const setListing = useCallback(
    async (center, shouldPublish, reason) => {
      try {
        if (shouldPublish) {
          await ops.publishDaycare(center.id);
          toast.success(`${center.name} is now live.`);
        } else {
          await ops.unpublishDaycare(center.id, reason);
          toast.success(`${center.name} has been pulled from the listings.`);
        }
        refreshAll();
      } catch (caught) {
        toast.error(caught.message);
      }
    },
    [refreshAll]
  );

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
          subtitle={`ID: ${row.publicId}`}
        />
      ),
    },
    {
      key: "owner",
      header: "Owner",
      width: 210,
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.owner.name}</strong>
          <small>{row.owner.email}</small>
          <small>{row.owner.phone}</small>
        </span>
      ),
    },
    {
      key: "city",
      header: "City",
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.city}</strong>
          <small>{row.area || row.state}</small>
        </span>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.centreType || "—"}</strong>
          <small>{row.capacity ? `${row.capacity} places` : "capacity not set"}</small>
        </span>
      ),
    },
    {
      key: "verification",
      header: "Verification",
      render: (row) => (
        <span className="centers__plan">
          <StatusPill status={row.verificationStatus} />
          <small>
            {row.documentsVerified}/{row.documentsTotal} docs verified
          </small>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span className="centers__plan">
          <StatusPill status={row.status} />
          <small>{row.verifiedBadge ? "Verified badge" : "No badge"}</small>
        </span>
      ),
    },
    {
      key: "listing",
      header: "Listing",
      render: (row) => (
        <Badge tone={row.isPublished ? "success" : "neutral"}>{row.listing}</Badge>
      ),
    },
    {
      key: "joined",
      header: "Joined On",
      render: (row) => <span className="cell-muted">{row.joinedOn}</span>,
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
            onClick={(event) => {
              event.stopPropagation();
              setActiveId(row.id);
            }}
          >
            View
          </Button>
          <KebabMenu items={rowActions} onSelect={() => setActiveId(row.id)} />
        </span>
      ),
    },
  ];

  const firstLoad = loading && !data;

  return (
    <div className={`page ${activeId ? "page--with-drawer" : ""}`.trim()}>
      <PageHeader
        title="Daycare Centers"
        subtitle="Every centre registered on the platform, whatever stage it has reached."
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
        searchPlaceholder="Search centers by name, owner, email, phone or ID..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <Card>
        <InlineLoader active={loading && Boolean(data)} />

        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : firstLoad ? (
          <TableSkeleton rows={6} columns={7} />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={centers}
              onRowClick={(row) => setActiveId(row.id)}
              activeRowId={activeId}
              minWidth={1220}
              emptyState={
                <EmptyState
                  icon="building"
                  title="No daycare centers match those filters"
                  description={
                    table.isDirty
                      ? "Try a broader search, or reset the filters to see all registered centers."
                      : "No centre has signed up yet."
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
        <CenterDrawer
          key={activeId}
          daycareId={activeId}
          canDecide={canDecide}
          onClose={() => setActiveId(null)}
          onSetListing={setListing}
        />
      ) : null}
    </div>
  );
}
