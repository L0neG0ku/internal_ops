import { useState } from "react";
import Drawer from "../../ui/Drawer/Drawer.jsx";
import { DrawerEntity, DrawerField, DrawerFields, DrawerSection } from "../../ui/Drawer/DrawerParts.jsx";
import Button from "../../ui/Button/Button.jsx";
import Avatar from "../../ui/Avatar/Avatar.jsx";
import Badge from "../../ui/Badge/Badge.jsx";
import StatusPill from "../../ui/StatusPill/StatusPill.jsx";
import TextField from "../../ui/TextField/TextField.jsx";
import { ticketPriorities, ticketStatusOptions } from "../../../data/tickets.js";
import { assignableAgents } from "../../../data/adminUsers.js";
import "./TicketDrawer.css";

export default function TicketDrawer({ ticket, onClose, onUpdate, onReply }) {
  const [reply, setReply] = useState("");

  if (!ticket) return null;

  const send = () => {
    if (!reply.trim()) return;
    onReply(ticket.id, reply.trim());
    setReply("");
  };

  return (
    <Drawer
      open
      title={ticket.id}
      subtitle="Support conversation"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={() => onUpdate(ticket.id, { status: "Closed" })}>
            Close
          </Button>
          <Button
            variant="warning"
            size="sm"
            onClick={() => onUpdate(ticket.id, { status: "Waiting for Response" })}
          >
            Waiting
          </Button>
          <Button
            variant="success"
            size="sm"
            onClick={() => onUpdate(ticket.id, { status: "Resolved" })}
          >
            Resolve
          </Button>
        </>
      }
    >
      <DrawerEntity
        icon={ticket.logo.icon}
        tone={ticket.logo.tone}
        title={ticket.subject}
        subtitle={ticket.centerName}
        badge={<StatusPill status={ticket.status} />}
      />

      <DrawerSection title="Ticket Details">
        <DrawerFields>
          <DrawerField
            label="Raised by"
            value={
              <span className="ticket-drawer__requester">
                {ticket.requester.name}
                <Badge tone={ticket.requester.type === "Parent" ? "info" : "brand"} size="sm">
                  {ticket.requester.type}
                </Badge>
              </span>
            }
          />
          <DrawerField label="Email" value={ticket.requester.email} />
          <DrawerField label="Category" value={ticket.category} />
          <DrawerField label="Priority" value={<StatusPill status={ticket.priority} />} />
          <DrawerField label="Created" value={`${ticket.createdOn.date} ${ticket.createdOn.time}`} />
          <DrawerField label="Last activity" value={ticket.lastActivity} />
        </DrawerFields>
      </DrawerSection>

      <DrawerSection title="Conversation">
        <ul className="ticket-drawer__thread">
          {ticket.messages.map((message) => (
            <li key={message.id} className={`ticket-drawer__message is-${message.role}`}>
              <Avatar initials={message.initials} tone={message.tone} size={28} />
              <div className="ticket-drawer__bubble">
                <header>
                  <strong>{message.author}</strong>
                  <span>
                    {message.date} · {message.time}
                  </span>
                </header>
                <p>{message.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="ticket-drawer__reply">
          <TextField
            type="textarea"
            rows={3}
            value={reply}
            onChange={setReply}
            placeholder="Write a reply to the requester..."
          />
          <Button variant="primary" size="sm" icon="arrowRight" onClick={send} disabled={!reply.trim()}>
            Send reply
          </Button>
        </div>
      </DrawerSection>

      <DrawerSection title="Manage">
        <div className="ticket-drawer__controls">
          <TextField
            label="Status"
            type="select"
            value={ticket.status}
            options={ticketStatusOptions.slice(1)}
            onChange={(value) => onUpdate(ticket.id, { status: value })}
          />
          <TextField
            label="Priority"
            type="select"
            value={ticket.priority}
            options={ticketPriorities}
            onChange={(value) => onUpdate(ticket.id, { priority: value })}
          />
          <TextField
            label="Assignee"
            type="select"
            value={ticket.assignee?.name || "Unassigned"}
            options={["Unassigned", ...assignableAgents.map((agent) => agent.name)]}
            onChange={(value) =>
              onUpdate(ticket.id, {
                assignee: assignableAgents.find((agent) => agent.name === value) || null,
              })
            }
          />
        </div>
      </DrawerSection>
    </Drawer>
  );
}
