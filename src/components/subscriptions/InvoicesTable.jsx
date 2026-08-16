import { useMemo } from "react";
import Card from "../ui/Card/Card.jsx";
import FilterBar from "../ui/FilterBar/FilterBar.jsx";
import DataTable from "../ui/DataTable/DataTable.jsx";
import Pagination from "../ui/Pagination/Pagination.jsx";
import StatusPill from "../ui/StatusPill/StatusPill.jsx";
import EntityCell from "../ui/EntityCell/EntityCell.jsx";
import EmptyState from "../ui/EmptyState/EmptyState.jsx";
import Button from "../ui/Button/Button.jsx";
import Badge from "../ui/Badge/Badge.jsx";
import KebabMenu from "../ui/KebabMenu/KebabMenu.jsx";
import useTableControls from "../../hooks/useTableControls.js";
import { formatCurrency } from "../../utils/format.js";
import { invoiceStatusOptions, invoiceTypeOptions } from "../../data/invoices.js";

const rowActions = [
  { id: "download", label: "Download PDF", icon: "download" },
  { id: "resend", label: "Resend invoice", icon: "mail" },
  { id: "retry", label: "Retry payment", icon: "refresh" },
  { id: "refund", label: "Issue refund", icon: "rotateCcw", tone: "danger" },
];

export default function InvoicesTable({ rows }) {
  const filterDefs = useMemo(
    () => [
      { key: "status", label: "Status", options: invoiceStatusOptions, accessor: (row) => row.status },
      { key: "type", label: "Type", options: invoiceTypeOptions, accessor: (row) => row.type },
      {
        key: "payer",
        label: "Paid By",
        options: ["All Payers", "Parent", "Daycare"],
        accessor: (row) => row.payerType,
      },
    ],
    []
  );

  const table = useTableControls({
    rows,
    filterDefs,
    searchFields: [(row) => row.id, (row) => row.payer, (row) => row.centerName],
  });

  const columns = [
    {
      key: "id",
      header: "Invoice",
      width: 150,
      render: (row) => (
        <span className="cell-stack">
          <strong>{row.id}</strong>
          <small>{row.type}</small>
        </span>
      ),
    },
    {
      key: "payer",
      header: "Paid By",
      width: 200,
      render: (row) => (
        <EntityCell
          initials={row.payerInitials}
          tone={row.payerTone}
          title={row.payer}
          subtitle={<Badge tone={row.payerType === "Parent" ? "info" : "brand"} size="sm">{row.payerType}</Badge>}
        />
      ),
    },
    {
      key: "center",
      header: "Daycare Center",
      render: (row) => <span className="cell-muted">{row.centerName}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (row) => <strong className="subs__amount">{formatCurrency(row.amount)}</strong>,
    },
    {
      key: "commission",
      header: "Commission",
      align: "right",
      render: (row) =>
        row.commission ? (
          <strong className="subs__commission">{formatCurrency(row.commission)}</strong>
        ) : (
          <span className="cell-muted">—</span>
        ),
    },
    { key: "issued", header: "Issued", render: (row) => <span className="cell-muted">{row.issuedOn}</span> },
    { key: "due", header: "Due", render: (row) => <span className="cell-muted">{row.dueOn}</span> },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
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
        searchPlaceholder="Search by invoice number, payer or center..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <DataTable
        columns={columns}
        rows={table.rows}
        minWidth={1150}
        emptyState={
          <EmptyState
            icon="receipt"
            title="No invoices match those filters"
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
