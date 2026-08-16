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
import KebabMenu from "../../components/ui/KebabMenu/KebabMenu.jsx";
import CenterDrawer from "../../components/centers/CenterDrawer/CenterDrawer.jsx";
import useTableControls from "../../hooks/useTableControls.js";
import { formatCurrency } from "../../utils/format.js";
import {
  centerStats,
  centerStatusOptions,
  cityOptions,
  daycareCenters,
  planOptions,
  verificationStatusOptions,
} from "../../data/daycareCenters.js";
import "./DaycareCenters.css";

const rowActions = [
  { id: "view", label: "View profile", icon: "eye" },
  { id: "edit", label: "Edit details", icon: "edit" },
  { id: "message", label: "Message owner", icon: "mail" },
  { id: "suspend", label: "Suspend center", icon: "ban", tone: "danger" },
];

const enrolmentBands = ["All Enrolment", "No children", "1 – 50", "51 – 100", "100+"];

export default function DaycareCenters() {
  const [centers, setCenters] = useState(daycareCenters);
  const [activeId, setActiveId] = useState(null);

  const filterDefs = useMemo(
    () => [
      { key: "city", label: "City", options: cityOptions, accessor: (row) => row.city },
      { key: "status", label: "Status", options: centerStatusOptions, accessor: (row) => row.status },
      {
        key: "plan",
        label: "Subscription Plan",
        options: planOptions,
        accessor: (row) => row.plan.name,
      },
      {
        key: "verification",
        label: "Verification Status",
        options: verificationStatusOptions,
        accessor: (row) => row.verification.status,
      },
      {
        key: "enrolment",
        label: "More Filters",
        icon: "sliders",
        options: enrolmentBands,
        predicate: (row, value) => {
          if (value === "No children") return row.children === 0;
          if (value === "1 – 50") return row.children > 0 && row.children <= 50;
          if (value === "51 – 100") return row.children > 50 && row.children <= 100;
          return row.children > 100;
        },
      },
    ],
    []
  );

  const table = useTableControls({
    rows: centers,
    filterDefs,
    searchFields: [
      (row) => row.name,
      (row) => row.owner.name,
      (row) => row.owner.email,
      (row) => row.owner.phone,
      (row) => row.id,
      (row) => row.city,
    ],
  });

  const active = centers.find((row) => row.id === activeId) || null;

  const toggleStatus = (id) => {
    setCenters((current) =>
      current.map((row) =>
        row.id === id
          ? {
              ...row,
              status: row.status === "Active" ? "Inactive" : "Active",
              activity: row.status === "Active" ? "Suspended just now" : "Last active today",
            }
          : row
      )
    );
    setActiveId(null);
  };

  const columns = [
    {
      key: "center",
      header: "Daycare Center",
      width: 220,
      render: (row) => (
        <EntityCell
          icon={row.logo.icon}
          tone={row.logo.tone}
          title={row.name}
          subtitle={`ID: ${row.id}`}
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
          <small>{row.state}</small>
        </span>
      ),
    },
    {
      key: "plan",
      header: "Subscription Plan",
      render: (row) => (
        <span className="centers__plan">
          <StatusPill status={row.plan.name} />
          <small>{formatCurrency(row.plan.price)} / month</small>
        </span>
      ),
    },
    {
      key: "verification",
      header: "Verification Status",
      render: (row) => (
        <span className="centers__plan">
          <StatusPill status={row.verification.status} />
          <small>{row.verification.note}</small>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span className="centers__plan">
          <StatusPill status={row.status} />
          <small>{row.activity}</small>
        </span>
      ),
    },
    {
      key: "children",
      header: "Children Enrolled",
      align: "right",
      render: (row) => <strong className="centers__count">{row.children}</strong>,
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
          <KebabMenu
            items={rowActions}
            onSelect={(item) => (item.id === "suspend" ? toggleStatus(row.id) : setActiveId(row.id))}
          />
        </span>
      ),
    },
  ];

  return (
    <div className={`page ${active ? "page--with-drawer" : ""}`.trim()}>
      <PageHeader
        title="Daycare Centers"
        subtitle="View and manage all registered daycare centers on the platform."
        actions={
          <>
            <Button icon="upload">Export</Button>
            <Button variant="primary" icon="plus">
              Add Center
            </Button>
          </>
        }
      />

      <StatTiles tiles={centerStats} />

      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search centers by name, owner, email, phone..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <Card>
        <DataTable
          columns={columns}
          rows={table.rows}
          onRowClick={(row) => setActiveId(row.id)}
          activeRowId={activeId}
          minWidth={1180}
          emptyState={
            <EmptyState
              icon="building"
              title="No daycare centers match those filters"
              description="Try a broader search, or reset the filters to see all registered centers."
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

      <CenterDrawer center={active} onClose={() => setActiveId(null)} onToggleStatus={toggleStatus} />
    </div>
  );
}
