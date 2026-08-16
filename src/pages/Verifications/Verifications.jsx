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
import Avatar from "../../components/ui/Avatar/Avatar.jsx";
import KebabMenu from "../../components/ui/KebabMenu/KebabMenu.jsx";
import BulkActionBar from "../../components/verifications/BulkActionBar/BulkActionBar.jsx";
import VerificationDrawer from "../../components/verifications/VerificationDrawer/VerificationDrawer.jsx";
import useTableControls from "../../hooks/useTableControls.js";
import { formatDate, formatTime, TODAY } from "../../utils/date.js";
import { cityOptions } from "../../data/daycareCenters.js";
import {
  dateRangeOptions,
  reviewerOptions,
  verificationRequests,
  verificationStats,
  verificationStatusFilter,
} from "../../data/verificationRequests.js";
import "./Verifications.css";

const rowActions = [
  { id: "view", label: "View details", icon: "eye" },
  { id: "assign", label: "Assign reviewer", icon: "userCheck" },
  { id: "documents", label: "Download documents", icon: "download" },
  { id: "contact", label: "Contact owner", icon: "mail" },
];

const rangeDays = { Today: 0, "Last 7 days": 7, "Last 30 days": 30, "This month": 31 };

export default function Verifications() {
  const [requests, setRequests] = useState(verificationRequests);
  const [activeId, setActiveId] = useState(null);

  const filterDefs = useMemo(
    () => [
      { key: "status", label: "Status", options: verificationStatusFilter, accessor: (row) => row.status },
      { key: "city", label: "City", options: cityOptions, accessor: (row) => row.city },
      {
        key: "reviewer",
        label: "Reviewer",
        options: reviewerOptions,
        accessor: (row) => row.reviewer?.name || "Unassigned",
      },
      { key: "plan", label: "Plan", options: ["All Plans", "Premium", "Basic"], accessor: (row) => row.plan },
      {
        key: "range",
        label: "Date Range",
        icon: "calendar",
        options: dateRangeOptions,
        predicate: (row, value) => {
          const days = Math.floor((TODAY - row.submittedOn.sortKey) / 86400000);
          return days <= rangeDays[value];
        },
      },
    ],
    []
  );

  const table = useTableControls({
    rows: requests,
    filterDefs,
    searchFields: [
      (row) => row.name,
      (row) => row.owner.name,
      (row) => row.owner.email,
      (row) => row.centerId,
      (row) => row.city,
    ],
  });

  const active = requests.find((row) => row.id === activeId) || null;

  /** Decisions only change local state — the API call goes here later. */
  const applyDecision = (ids, status) => {
    const stamp = new Date();
    setRequests((current) =>
      current.map((row) =>
        ids.includes(row.id)
          ? {
              ...row,
              status,
              timeline: [
                ...row.timeline,
                {
                  id: `decision-${stamp.getTime()}`,
                  label: `Marked as ${status}`,
                  date: formatDate(stamp),
                  time: formatTime(stamp),
                  tone: status === "Approved" ? "success" : status === "Rejected" ? "danger" : "brand",
                },
              ],
            }
          : row
      )
    );
  };

  const handleDecision = (id, status) => {
    applyDecision([id], status);
    setActiveId(null);
  };

  const handleBulk = (status) => {
    applyDecision(table.selectedIds, status);
    table.clearSelection();
  };

  const assignReviewer = (id, reviewer) =>
    setRequests((current) => current.map((row) => (row.id === id ? { ...row, reviewer } : row)));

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
    { key: "plan", header: "Plan", render: (row) => <StatusPill status={row.plan} /> },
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

  return (
    <div className={`page ${active ? "page--with-drawer" : ""}`.trim()}>
      <PageHeader
        title="Verification Center"
        subtitle="Review and manage verification requests from daycare centers."
        actions={
          <>
            <Button icon="upload">Export</Button>
            <Button variant="primary" icon="plus" trailingIcon="chevronDown">
              New Review
            </Button>
          </>
        }
      />

      <StatTiles tiles={verificationStats} />

      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search daycare, owner, email..."
        filters={table.filters}
        onFilterChange={table.setFilter}
        onReset={table.reset}
      />

      <Card>
        <BulkActionBar
          count={table.selectedIds.length}
          allChecked={table.rows.length > 0 && table.rows.every((row) => table.selectedIds.includes(row.id))}
          someChecked={table.selectedIds.length > 0}
          onToggleAll={table.toggleAll}
          onAssign={() => table.clearSelection()}
          onApprove={() => handleBulk("Approved")}
          onReject={() => handleBulk("Rejected")}
          onMore={() => table.clearSelection()}
        />

        <DataTable
          columns={columns}
          rows={table.rows}
          selectable
          selectedIds={table.selectedIds}
          onToggleRow={table.toggleRow}
          onToggleAll={table.toggleAll}
          onRowClick={(row) => setActiveId(row.id)}
          activeRowId={activeId}
          minWidth={1080}
          emptyState={
            <EmptyState
              title="No verification requests found"
              description="Try a different search term or clear the filters to see the full queue."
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

      <VerificationDrawer
        key={active?.id}
        request={active}
        onClose={() => setActiveId(null)}
        onDecision={handleDecision}
        onAssign={assignReviewer}
      />
    </div>
  );
}
