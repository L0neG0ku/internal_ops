import { useMemo } from "react";
import Card from "../ui/Card/Card.jsx";
import FilterBar from "../ui/FilterBar/FilterBar.jsx";
import DataTable from "../ui/DataTable/DataTable.jsx";
import Pagination from "../ui/Pagination/Pagination.jsx";
import StatusPill from "../ui/StatusPill/StatusPill.jsx";
import EntityCell from "../ui/EntityCell/EntityCell.jsx";
import EmptyState from "../ui/EmptyState/EmptyState.jsx";
import Button from "../ui/Button/Button.jsx";
import KebabMenu from "../ui/KebabMenu/KebabMenu.jsx";
import useTableControls from "../../hooks/useTableControls.js";
import { formatCurrency } from "../../utils/format.js";
import { cityOptions } from "../../data/daycareCenters.js";
import { parentStatusOptions } from "../../data/parentSubscriptions.js";
import { cycleLabels } from "../../data/pools.js";

const rowActions = [
  { id: "invoices", label: "View payments", icon: "receipt" },
  { id: "contact", label: "Contact parent", icon: "mail" },
  { id: "refund", label: "Issue refund", icon: "rotateCcw" },
  { id: "cancel", label: "Cancel subscription", icon: "ban", tone: "danger" },
];

export default function ParentSubscriptionsTable({ rows }) {
  const filterDefs = useMemo(
    () => [
      { key: "status", label: "Status", options: parentStatusOptions, accessor: (row) => row.status },
      { key: "cycle", label: "Billing Cycle", options: ["All Cycles", ...cycleLabels], accessor: (row) => row.cycle },
      { key: "city", label: "City", options: cityOptions, accessor: (row) => row.city },
    ],
    []
  );

  const table = useTableControls({
    rows,
    filterDefs,
    searchFields: [
      (row) => row.parent.name,
      (row) => row.parent.email,
      (row) => row.child.name,
      (row) => row.centerName,
    ],
  });

  const columns = [
    {
      key: "parent",
      header: "Parent",
      width: 200,
      render: (row) => (
        <EntityCell
          initials={row.parent.initials}
          tone={row.parent.tone}
          title={row.parent.name}
          subtitle={row.parent.email}
        />
      ),
    },
    {
      key: "child",
      header: "Child",
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.child.name}</strong>
          <small>{row.child.age} years old</small>
        </span>
      ),
    },
    {
      key: "center",
      header: "Daycare Center",
      width: 200,
      render: (row) => (
        <EntityCell icon={row.logo.icon} tone={row.logo.tone} title={row.centerName} subtitle={row.city} />
      ),
    },
    { key: "cycle", header: "Cycle", render: (row) => <span className="cell-muted">{row.cycle}</span> },
    {
      key: "amount",
      header: "Fee",
      render: (row) => (
        <span className="cell-stack">
          <strong>{formatCurrency(row.amount)}</strong>
          <small>{formatCurrency(row.monthlyValue)} / month</small>
        </span>
      ),
    },
    {
      key: "commission",
      header: "Commission",
      render: (row) => <strong className="subs__commission">{formatCurrency(row.commission)}</strong>,
    },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    { key: "next", header: "Next Billing", render: (row) => <span className="cell-muted">{row.nextBilling}</span> },
    {
      key: "action",
      header: "Action",
      align: "right",
      width: 60,
      render: () => (
        <span className="cell-actions">
          <KebabMenu items={rowActions} />
        </span>
      ),
    },
  ];

  return (
    <Card>
      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search by parent, child or center..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <DataTable
        columns={columns}
        rows={table.rows}
        minWidth={1180}
        emptyState={
          <EmptyState
            icon="users"
            title="No parent subscriptions match those filters"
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
  );
}
