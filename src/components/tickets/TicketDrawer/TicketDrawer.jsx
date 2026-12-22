import { useMemo, useState } from "react";
import Drawer from "../../ui/Drawer/Drawer.jsx";
import {
  DrawerEntity,
  DrawerField,
  DrawerFields,
  DrawerSection,
} from "../../ui/Drawer/DrawerParts.jsx";
import Button from "../../ui/Button/Button.jsx";
import Avatar from "../../ui/Avatar/Avatar.jsx";
import Badge from "../../ui/Badge/Badge.jsx";
import StatusPill from "../../ui/StatusPill/StatusPill.jsx";
import TextField from "../../ui/TextField/TextField.jsx";
import Icon from "../../../icons/Icon.jsx";
import { ErrorState } from "../../ui/LoadState/LoadState.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  mapTicket,
  ticketCategoryValue,
  ticketPriorityValue,
} from "../../../lib/mappers.js";
import "./TicketDrawer.css";

/**
 * One ticket, its thread, and everything an agent can do to it.
 *
 * The drawer fetches the ticket itself rather than taking the queue's row,
 * because the queue row has no messages — the list endpoint deliberately
 * leaves them out, since loading every message for every row is not paging.
 *
 * The reply box has two buttons, and the difference matters:
 *
 *   Send reply      goes to the requester, stamps the first-response time,
 *                   and moves the ticket to "Waiting for Response".
 *   Internal note   ops only. The requester never sees it, and it does NOT
 *                   count as having answered them.
 *
 * An internal note is styled differently for the same reason it exists: an
 * agent skim-reading a thread has to be able to tell at a glance what the
 * requester has actually been told.
 */

const STATUS_OPTIONS = ["Open", "In Progress", "Waiting for Response"];
const STATUS_VALUES = {
  Open: "OPEN",
  "In Progress": "IN_PROGRESS",
  "Waiting for Response": "WAITING_FOR_RESPONSE",
};

const UNASSIGNED = "Unassigned";

export default function TicketDrawer({
  ticketId,
  canWork,
  agents = [],
  onClose,
  onChanged,
  onDone,
  onError,
}) {
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  const { data, error, reload } = useApiResource(
    (signal) => ops.getTicket(ticketId, { signal }),
    [ticketId]
  );

  const ticket = useMemo(() => (data ? mapTicket(data) : null), [data]);

  /** Every action is the same shape: run it, refresh both views, report. */
  const run = async (action, successMessage) => {
    setBusy(true);
    try {
      await action();
      reload();
      onChanged?.();
      if (successMessage) onDone?.(successMessage);
    } catch (caught) {
      onError?.(caught.message);
    } finally {
      setBusy(false);
    }
  };

  const send = (internal) => {
    const body = reply.trim();
    if (!body) return;
    return run(
      async () => {
        await ops.replyToTicket(ticketId, body, { internal });
        setReply("");
      },
      internal ? "Note saved for the team." : "Reply sent.",
    );
  };

  if (error) {
    return (
      <Drawer open title="Ticket" onClose={onClose}>
        <ErrorState error={error} onRetry={reload} />
      </Drawer>
    );
  }

  if (!ticket) {
    return (
      <Drawer open title="Ticket" subtitle="Loading…" onClose={onClose}>
        <div className="ticket-drawer__loading" role="status">
          <span className="ticket-drawer__spinner" aria-hidden="true" />
          Fetching the conversation…
        </div>
      </Drawer>
    );
  }

  if (!ticket) return null;

  const closed = ticket.statusValue === "CLOSED";
  const settled = closed || ticket.statusValue === "RESOLVED";

  return (
    <Drawer
      open
      title={ticket.publicId}
      subtitle="Support conversation"
      onClose={onClose}
      footer={
        canWork ? (
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={busy || closed}
              onClick={() => run(() => ops.closeTicket(ticketId), "Ticket closed.")}
            >
              Close
            </Button>
            <Button
              variant="success"
              size="sm"
              disabled={busy || settled}
              onClick={() => run(() => ops.resolveTicket(ticketId), "Marked resolved.")}
            >
              Resolve
            </Button>
          </>
        ) : undefined
      }
    >
      <DrawerEntity
        icon="headset"
        tone={ticket.requester?.tone || "brand"}
        title={ticket.subject}
        subtitle={ticket.centerName}
        badge={<StatusPill status={ticket.status} />}
      />

      {closed ? (
        <p className="ticket-drawer__closed">
          <Icon name="lock" size={15} /> This ticket is closed. Nobody can add to
          it — a new problem needs a new ticket.
        </p>
      ) : null}

      <DrawerSection title="Ticket Details">
        <DrawerFields>
          <DrawerField
            label="Raised by"
            value={
              ticket.requester ? (
                <span className="ticket-drawer__requester">
                  {ticket.requester.name}
                  <Badge
                    tone={ticket.requester.type === "Parent" ? "info" : "brand"}
                    size="sm"
                  >
                    {ticket.requester.type}
                  </Badge>
                </span>
              ) : (
                "—"
              )
            }
          />
          <DrawerField label="Email" value={ticket.requester?.email || "—"} />
          <DrawerField label="Phone" value={ticket.requester?.phone || "—"} />
          <DrawerField label="Category" value={ticket.category} />
          <DrawerField label="Priority" value={<StatusPill status={ticket.priority} />} />
          <DrawerField
            label="Created"
            value={`${ticket.createdOn.date} ${ticket.createdOn.time}`}
          />
          <DrawerField label="Last activity" value={ticket.lastActivity} />
          <DrawerField
            label="First reply"
            value={
              ticket.firstResponse || (
                <span className="ticket-drawer__unanswered">Nobody has replied yet</span>
              )
            }
          />
        </DrawerFields>
      </DrawerSection>

      <DrawerSection title="Conversation">
        <ul className="ticket-drawer__thread">
          {ticket.messages.map((message) => (
            <li
              key={message.id}
              className={`ticket-drawer__message is-${message.role}${
                message.isInternal ? " is-internal" : ""
              }`}
            >
              <Avatar initials={message.initials} tone={message.tone} size={28} />
              <div className="ticket-drawer__bubble">
                <header>
                  <strong>{message.author}</strong>
                  {message.isInternal ? (
                    <Badge tone="warning" size="sm">
                      Internal
                    </Badge>
                  ) : null}
                  <span>
                    {message.date} · {message.time}
                  </span>
                </header>
                <p>{message.body}</p>
              </div>
            </li>
          ))}
        </ul>

        {canWork && !closed ? (
          <div className="ticket-drawer__reply">
            <TextField
              type="textarea"
              rows={3}
              value={reply}
              onChange={setReply}
              disabled={busy}
              placeholder="Write a reply to the requester, or a note for the team..."
            />
            <div className="ticket-drawer__reply-actions">
              <Button
                variant="primary"
                size="sm"
                icon="arrowRight"
                onClick={() => send(false)}
                disabled={!reply.trim() || busy}
              >
                Send reply
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon="lock"
                onClick={() => send(true)}
                disabled={!reply.trim() || busy}
              >
                Internal note
              </Button>
            </div>
            <p className="ticket-drawer__reply-hint">
              A reply goes to {ticket.requester?.name || "the requester"}. An
              internal note stays with the team and does not count as answering
              them.
            </p>
          </div>
        ) : null}
      </DrawerSection>

      {canWork ? (
        <DrawerSection title="Manage">
          <div className="ticket-drawer__controls">
            <TextField
              label="Status"
              type="select"
              value={ticket.status}
              options={settled ? [ticket.status, ...STATUS_OPTIONS] : STATUS_OPTIONS}
              disabled={busy || closed}
              onChange={(value) => {
                const next = STATUS_VALUES[value];
                // Resolve and Close are their own buttons, so the dropdown
                // offers neither — picking the current settled label is a
                // no-op rather than an error.
                if (!next) return;
                run(() => ops.triageTicket(ticketId, { status: next }), "Status updated.");
              }}
            />
            <TextField
              label="Priority"
              type="select"
              value={ticket.priority}
              options={Object.values(TICKET_PRIORITY_LABELS)}
              disabled={busy || closed}
              onChange={(value) =>
                run(
                  () => ops.triageTicket(ticketId, { priority: ticketPriorityValue(value) }),
                  "Priority updated.",
                )
              }
            />
            <TextField
              label="Category"
              type="select"
              value={ticket.category}
              options={Object.values(TICKET_CATEGORY_LABELS)}
              disabled={busy || closed}
              onChange={(value) =>
                run(
                  () => ops.triageTicket(ticketId, { category: ticketCategoryValue(value) }),
                  "Category updated.",
                )
              }
            />
            <TextField
              label="Assignee"
              type="select"
              value={ticket.assignee?.name || UNASSIGNED}
              options={[UNASSIGNED, ...agents.map((agent) => agent.name)]}
              disabled={busy || closed}
              onChange={(value) => {
                if (value === UNASSIGNED) {
                  // Explicit, because with every PATCH field optional a null
                  // cannot mean "clear it".
                  run(() => ops.triageTicket(ticketId, { unassign: true }), "Unassigned.");
                  return;
                }
                const agent = agents.find((item) => item.name === value);
                if (!agent) return;
                run(
                  () => ops.triageTicket(ticketId, { assignee_user_id: agent.id }),
                  `Assigned to ${agent.short}.`,
                );
              }}
            />
          </div>
        </DrawerSection>
      ) : null}
    </Drawer>
  );
}
