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
import Avatar from "../../components/ui/Avatar/Avatar.jsx";
import KebabMenu from "../../components/ui/KebabMenu/KebabMenu.jsx";
import TicketDrawer from "../../components/tickets/TicketDrawer/TicketDrawer.jsx";
import useTableControls from "../../hooks/useTableControls.js";
import { formatDate, formatTime } from "../../utils/date.js";
import {
  assigneeOptions,
  requesterTypeOptions,
  ticketCategoryOptions,
  ticketCounts,
  ticketPriorityOptions,
  ticketStatusOptions,
  tickets as seedTickets,
} from "../../data/tickets.js";
import "./SupportTickets.css";

const tiles = [
  { id: "open", label: "Open Tickets", value: String(ticketCounts.open), note: "4 from yesterday", direction: "down", tone: "warning", icon: "inbox" },
  { id: "progress", label: "In Progress", value: String(ticketCounts.inProgress), note: "being worked on", tone: "info", icon: "refresh" },
  { id: "waiting", label: "Waiting for Response", value: String(ticketCounts.waiting), note: "awaiting requester", tone: "brand", icon: "clock" },
  { id: "resolved", label: "Resolved Today", value: String(ticketCounts.resolvedToday), note: "5 today", direction: "up", tone: "success", icon: "checkCircle" },
  { id: "response", label: "Avg. First Response", value: "41 min", note: "8 min faster", direction: "down", tone: "danger", icon: "message" },
];

const rowActions = [
  { id: "open", label: "Open conversation", icon: "message" },
  { id: "assign", label: "Assign to me", icon: "userCheck" },
  { id: "escalate", label: "Escalate", icon: "flag" },
  { id: "close", label: "Close ticket", icon: "close", tone: "danger" },
];

export default function SupportTickets() {
  const [tickets, setTickets] = useState(seedTickets);
  const [activeId, setActiveId] = useState(null);

  const filterDefs = useMemo(
    () => [
      { key: "status", label: "Status", options: ticketStatusOptions, accessor: (row) => row.status },
      { key: "priority", label: "Priority", options: ticketPriorityOptions, accessor: (row) => row.priority },
      { key: "category", label: "Category", options: ticketCategoryOptions, accessor: (row) => row.category },
      { key: "requester", label: "Requester", options: requesterTypeOptions, accessor: (row) => row.requester.type },
      { key: "assignee", label: "Assignee", options: assigneeOptions, accessor: (row) => row.assignee?.name || "Unassigned" },
    ],
    []
  );

  const table = useTableControls({
    rows: tickets,
    filterDefs,
    searchFields: [
      (row) => row.id,
      (row) => row.subject,
      (row) => row.requester.name,
      (row) => row.centerName,
    ],
  });

  const active = tickets.find((row) => row.id === activeId) || null;

  const updateTicket = (id, patch) =>
    setTickets((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const addReply = (id, body) => {
    const now = new Date();
    setTickets((current) =>
      current.map((row) =>
        row.id === id
          ? {
              ...row,
              status: row.status === "Open" ? "In Progress" : row.status,
              lastActivity: formatDate(now),
              messages: [
                ...row.messages,
                {
                  id: `m-${now.getTime()}`,
                  author: "Admin Ops",
                  initials: "AO",
                  tone: "brand",
                  role: "agent",
                  body,
                  date: formatDate(now),
                  time: formatTime(now),
                },
              ],
            }
          : row
      )
    );
  };

  const columns = [
    {
      key: "ticket",
      header: "Ticket",
      width: 260,
      render: (row) => (
        <span className="cell-stack">
          <strong className="tickets__subject">{row.subject}</strong>
          <small>{row.id}</small>
        </span>
      ),
    },
    {
      key: "requester",
      header: "Raised By",
      width: 200,
      render: (row) => (
        <EntityCell
          initials={row.requester.initials}
          tone={row.requester.tone}
          title={row.requester.name}
          subtitle={<Badge tone={row.requester.type === "Parent" ? "info" : "brand"} size="sm">{row.requester.type}</Badge>}
        />
      ),
    },
    { key: "center", header: "Daycare Center", render: (row) => <span className="cell-muted">{row.centerName}</span> },
    { key: "category", header: "Category", render: (row) => <span className="cell-muted">{row.category}</span> },
    { key: "priority", header: "Priority", render: (row) => <StatusPill status={row.priority} /> },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    {
      key: "assignee",
      header: "Assignee",
      render: (row) =>
        row.assignee ? (
          <span className="tickets__assignee">
            <Avatar initials={row.assignee.initials} tone="brand" size={24} />
            {row.assignee.name.split(" ")[0]}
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
      width: 120,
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
          <KebabMenu items={rowActions} onSelect={() => setActiveId(row.id)} />
        </span>
      ),
    },
  ];

  return (
    <div className={`page ${active ? "page--with-drawer" : ""}`.trim()}>
      <PageHeader
        title="Support Tickets"
        subtitle="Queries raised by daycare centers and by parents using the Kinderly app."
        actions={
          <>
            <Button icon="upload">Export</Button>
            <Button variant="primary" icon="plus">
              New Ticket
            </Button>
          </>
        }
      />

      <StatTiles tiles={tiles} />

      <FilterBar
        query={table.query}
        onQueryChange={table.setQuery}
        searchPlaceholder="Search by ticket ID, subject, requester or center..."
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
          minWidth={1240}
          emptyState={
            <EmptyState
              icon="headset"
              title="No tickets match those filters"
              description="Try a different status or clear the filters to see the whole queue."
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

      <TicketDrawer
        key={active?.id}
        ticket={active}
        onClose={() => setActiveId(null)}
        onUpdate={updateTicket}
        onReply={addReply}
      />
    </div>
  );
}
