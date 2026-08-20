import { useMemo } from "react";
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
import Icon from "../../icons/Icon.jsx";
import { ErrorState, InlineLoader, TableSkeleton } from "../../components/ui/LoadState/LoadState.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import useServerTable from "../../hooks/useServerTable.js";
import * as ops from "../../api/ops.js";
import { mapStaffUser, roleValue } from "../../lib/mappers.js";
import { roles } from "../../data/adminUsers.js";
import "./Users.css";

const ROLE_OPTIONS = [
  "All Roles",
  "Super Admin",
  "Verification Reviewer",
  "Support Agent",
  "Finance",
  "Read-only",
];

const STATUS_OPTIONS = ["All Status", "Active", "Suspended", "Deleted"];
const STATUS_VALUES = { Active: "ACTIVE", Suspended: "SUSPENDED", Deleted: "DELETED" };

export default function Users() {
  const filterDefs = useMemo(
    () => [
      { key: "role", label: "Role", param: "role", options: ROLE_OPTIONS, toParam: roleValue },
      {
        key: "status",
        label: "Status",
        param: "status",
        options: STATUS_OPTIONS,
        toParam: (value) => STATUS_VALUES[value],
      },
    ],
    []
  );

  const table = useServerTable({ filterDefs, initialPageSize: 10 });

  const { data, meta, loading, error, reload } = useApiResource(
    (signal) => ops.listUsers(table.params, { signal }),
    [table.paramsKey]
  );

  const { data: stats } = useApiResource((signal) => ops.userStats({ signal }), []);

  const users = useMemo(() => (data || []).map(mapStaffUser), [data]);
  const total = meta?.total ?? users.length;

  const tiles = useMemo(() => {
    if (!stats) return [];
    const roleCount = Object.values(stats.by_role).filter(Boolean).length;
    return [
      { id: "total", label: "Total Staff", value: String(stats.total), note: `across ${roleCount} roles`, tone: "brand", icon: "users" },
      { id: "active", label: "Active", value: String(stats.active), note: "can sign in", tone: "success", icon: "userCheck" },
      {
        id: "pending",
        label: "Awaiting Activation",
        value: String(stats.awaiting_activation),
        note: "no password set",
        tone: "warning",
        icon: "mail",
      },
      { id: "suspended", label: "Suspended", value: String(stats.suspended), note: "access revoked", tone: "danger", icon: "ban" },
      {
        id: "reviewers",
        label: "Reviewers",
        value: String(
          (stats.by_role.OPS_REVIEWER || 0) + (stats.by_role.OPS_SUPER_ADMIN || 0)
        ),
        note: "can decide verifications",
        tone: "info",
        icon: "shieldCheck",
      },
    ];
  }, [stats]);

  const columns = [
    {
      key: "user",
      header: "User",
      width: 250,
      render: (row) => (
        <EntityCell initials={row.initials} tone={row.tone} title={row.name} subtitle={row.email} />
      ),
    },
    { key: "role", header: "Role", render: (row) => <StatusPill status={row.role} /> },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    {
      key: "workload",
      header: "Open Reviews",
      align: "right",
      render: (row) =>
        row.openAssignments ? (
          <strong className="users__workload">{row.openAssignments}</strong>
        ) : (
          <span className="cell-muted">—</span>
        ),
    },
    {
      key: "lastLogin",
      header: "Last Login",
      render: (row) => <span className="cell-muted">{row.lastLogin}</span>,
    },
    {
      key: "activated",
      header: "Account",
      render: (row) =>
        row.activated ? (
          <span className="users__twofa is-on">
            <Icon name="shieldCheck" size={14} />
            Activated
          </span>
        ) : (
          <span className="users__twofa">
            <Icon name="alertCircle" size={14} />
            No password
          </span>
        ),
    },
    {
      key: "addedOn",
      header: "Added On",
      render: (row) => <span className="cell-muted">{row.addedOn}</span>,
    },
  ];

  const firstLoad = loading && !data;

  return (
    <div className="page">
      <PageHeader
        title="Users & Admins"
        subtitle="Kribble operations staff and what each of them can access."
        actions={
          <Button icon="rotateCcw" onClick={reload} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {tiles.length ? <StatTiles tiles={tiles} /> : null}

      <Card className="users__roles">
        <h2>Roles</h2>
        <ul>
          {roles.map((role) => (
            <li key={role.id}>
              <Badge tone={role.tone}>{role.name}</Badge>
              <p>{role.description}</p>
              <small>{stats?.by_role?.[role.apiRole] ?? 0} people</small>
            </li>
          ))}
        </ul>
      </Card>

      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search by name or email..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <Card>
        <InlineLoader active={loading && Boolean(data)} />

        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : firstLoad ? (
          <TableSkeleton rows={6} columns={6} />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={users}
              minWidth={1000}
              emptyState={
                <EmptyState
                  icon="users"
                  title="No staff match those filters"
                  description={
                    table.isDirty
                      ? "Try a different search term or clear the filters."
                      : "No ops accounts exist yet. Create one with scripts/create_ops_user.py."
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
    </div>
  );
}
