import { useMemo, useState } from "react";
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
import KebabMenu from "../../components/ui/KebabMenu/KebabMenu.jsx";
import useTableControls from "../../hooks/useTableControls.js";
import {
  adminCounts,
  adminUsers as seedUsers,
  roleOptions,
  roles,
  userStatusOptions,
} from "../../data/adminUsers.js";
import "./Users.css";

const tiles = [
  { id: "total", label: "Total Admins", value: String(adminCounts.total), note: "across 5 roles", tone: "brand", icon: "users" },
  { id: "active", label: "Active", value: String(adminCounts.active), note: "signed in recently", tone: "success", icon: "userCheck" },
  { id: "invited", label: "Pending Invites", value: String(adminCounts.invited), note: "awaiting acceptance", tone: "warning", icon: "mail" },
  { id: "suspended", label: "Suspended", value: String(adminCounts.suspended), note: "access revoked", tone: "danger", icon: "ban" },
  {
    id: "twofa",
    label: "2FA Enabled",
    value: `${Math.round((adminCounts.twoFactor / adminCounts.total) * 100)}%`,
    note: `${adminCounts.total - adminCounts.twoFactor} still to enrol`,
    tone: "info",
    icon: "shieldCheck",
  },
];

const rowActions = [
  { id: "role", label: "Change role", icon: "edit" },
  { id: "reset", label: "Send password reset", icon: "mail" },
  { id: "2fa", label: "Reset 2FA", icon: "shieldCheck" },
  { id: "suspend", label: "Suspend access", icon: "ban", tone: "danger" },
];

export default function Users() {
  const [users, setUsers] = useState(seedUsers);

  const filterDefs = useMemo(
    () => [
      { key: "role", label: "Role", options: roleOptions, accessor: (row) => row.role },
      { key: "status", label: "Status", options: userStatusOptions, accessor: (row) => row.status },
      {
        key: "twofa",
        label: "2FA",
        options: ["All 2FA", "Enabled", "Not enabled"],
        predicate: (row, value) => (value === "Enabled" ? row.twoFactor : !row.twoFactor),
      },
    ],
    []
  );

  const table = useTableControls({
    rows: users,
    filterDefs,
    initialPageSize: 10,
    searchFields: [(row) => row.name, (row) => row.email, (row) => row.role],
  });

  const toggleSuspend = (id) =>
    setUsers((current) =>
      current.map((row) =>
        row.id === id
          ? { ...row, status: row.status === "Suspended" ? "Active" : "Suspended" }
          : row
      )
    );

  const columns = [
    {
      key: "user",
      header: "User",
      width: 240,
      render: (row) => (
        <EntityCell initials={row.initials} tone={row.tone} title={row.name} subtitle={row.email} />
      ),
    },
    { key: "role", header: "Role", render: (row) => <StatusPill status={row.role} /> },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    { key: "lastLogin", header: "Last Login", render: (row) => <span className="cell-muted">{row.lastLogin}</span> },
    {
      key: "twoFactor",
      header: "2FA",
      render: (row) =>
        row.twoFactor ? (
          <span className="users__twofa is-on">
            <Icon name="shieldCheck" size={14} />
            Enabled
          </span>
        ) : (
          <span className="users__twofa">
            <Icon name="alertCircle" size={14} />
            Not set
          </span>
        ),
    },
    { key: "addedOn", header: "Added On", render: (row) => <span className="cell-muted">{row.addedOn}</span> },
    {
      key: "action",
      header: "Action",
      align: "right",
      width: 60,
      render: (row) => (
        <span className="cell-actions">
          <KebabMenu
            items={rowActions}
            onSelect={(item) => (item.id === "suspend" ? toggleSuspend(row.id) : undefined)}
          />
        </span>
      ),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Users & Admins"
        subtitle="Kinderly operations staff and what each of them can access."
        actions={
          <>
            <Button icon="upload">Export</Button>
            <Button variant="primary" icon="userPlus">
              Invite Admin
            </Button>
          </>
        }
      />

      <StatTiles tiles={tiles} />

      <Card className="users__roles">
        <h2>Roles</h2>
        <ul>
          {roles.map((role) => (
            <li key={role.id}>
              <Badge tone={role.tone}>{role.name}</Badge>
              <p>{role.description}</p>
              <small>{users.filter((user) => user.role === role.name).length} people</small>
            </li>
          ))}
        </ul>
      </Card>

      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search by name, email or role..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <Card>
        <DataTable
          columns={columns}
          rows={table.rows}
          minWidth={980}
          emptyState={
            <EmptyState
              icon="users"
              title="No admins match those filters"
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
          total={table.total}
          onPageChange={table.setPage}
          onPageSizeChange={table.setPageSize}
        />
      </Card>
    </div>
  );
}
