import { useMemo } from "react";
import Card from "../ui/Card/Card.jsx";
import FilterBar from "../ui/FilterBar/FilterBar.jsx";
import DataTable from "../ui/DataTable/DataTable.jsx";
import Pagination from "../ui/Pagination/Pagination.jsx";
import StatusPill from "../ui/StatusPill/StatusPill.jsx";
import EntityCell from "../ui/EntityCell/EntityCell.jsx";
import EmptyState from "../ui/EmptyState/EmptyState.jsx";
import Button from "../ui/Button/Button.jsx";
import Toggle from "../ui/Toggle/Toggle.jsx";
import KebabMenu from "../ui/KebabMenu/KebabMenu.jsx";
import useTableControls from "../../hooks/useTableControls.js";
import { formatCurrency } from "../../utils/format.js";
import { cityOptions, planOptions } from "../../data/daycareCenters.js";
import { centerPlanStatusOptions } from "../../data/centerPlans.js";
import { cycleLabels } from "../../data/pools.js";

const rowActions = [
  { id: "invoice", label: "View invoices", icon: "receipt" },
  { id: "change", label: "Change plan", icon: "edit" },
  { id: "cancel", label: "Cancel subscription", icon: "ban", tone: "danger" },
];

export default function CenterPlansTable({ rows, onToggleAutoRenew }) {
  const filterDefs = useMemo(
    () => [
      { key: "status", label: "Status", options: centerPlanStatusOptions, accessor: (row) => row.status },
      { key: "plan", label: "Plan", options: planOptions, accessor: (row) => row.plan },
      { key: "cycle", label: "Billing Cycle", options: ["All Cycles", ...cycleLabels], accessor: (row) => row.cycle },
      { key: "city", label: "City", options: cityOptions, accessor: (row) => row.city },
    ],
    []
  );

  const table = useTableControls({
    rows,
    filterDefs,
    searchFields: [(row) => row.centerName, (row) => row.centerId, (row) => row.owner.name],
  });

  const columns = [
    {
      key: "center",
      header: "Daycare Center",
      width: 230,
      render: (row) => (
        <EntityCell icon={row.logo.icon} tone={row.logo.tone} title={row.centerName} subtitle={`ID: ${row.centerId}`} />
      ),
    },
    { key: "plan", header: "Plan", render: (row) => <StatusPill status={row.plan} /> },
    { key: "cycle", header: "Billing Cycle", render: (row) => <span className="cell-muted">{row.cycle}</span> },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="cell-stack">
          <strong>{formatCurrency(row.amount)}</strong>
          <small>per {row.cycle.toLowerCase().replace("ly", "")}</small>
        </span>
      ),
    },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    { key: "started", header: "Started On", render: (row) => <span className="cell-muted">{row.startedOn}</span> },
    {
      key: "renews",
      header: "Renews On",
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.renewsOn}</strong>
          {row.renewsInDays !== null ? <small>in {row.renewsInDays} days</small> : null}
        </span>
      ),
    },
    {
      key: "auto",
      header: "Auto-renew",
      render: (row) => (
        <span onClick={(event) => event.stopPropagation()} role="presentation">
          <Toggle
            checked={row.autoRenew}
            onChange={() => onToggleAutoRenew(row.id)}
            label={`Auto-renew for ${row.centerName}`}
          />
        </span>
      ),
    },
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
        searchPlaceholder="Search by center name, ID or owner..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <DataTable
        columns={columns}
        rows={table.rows}
        minWidth={1120}
        emptyState={
          <EmptyState
            icon="card"
            title="No plans match those filters"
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
