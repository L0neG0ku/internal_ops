import { Link } from "react-router-dom";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Icon from "../../../icons/Icon.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import "./SupportOverview.css";

/** The real queue. Was `data/support.js`, which invented response times. */
export default function SupportOverview() {
  const { data } = useApiResource((signal) => ops.ticketStats({ signal }), []);

  const rows = data
    ? [
        { id: "open", icon: "inbox", tone: "warning", label: "Open", value: data.open },
        {
          id: "progress",
          icon: "refresh",
          tone: "info",
          label: "In progress",
          value: data.in_progress,
        },
        {
          id: "waiting",
          icon: "clock",
          tone: "brand",
          label: "Waiting on the requester",
          value: data.waiting_for_response,
        },
        {
          // The one that needs acting on.
          id: "unanswered",
          icon: "message",
          tone: data.awaiting_first_reply ? "danger" : "success",
          label: "Nobody has replied",
          value: data.awaiting_first_reply,
        },
      ]
    : [];

  return (
    <Card className="support">
      <SectionHeader
        title="Support Overview"
        action={
          <Link to="/support-tickets" className="link-action">
            View all
          </Link>
        }
      />

      <ul className="support__list">
        {rows.map((row) => (
          <li key={row.id} className={`support__row tone-${row.tone}`}>
            <span className="support__icon">
              <Icon name={row.icon} size={17} />
            </span>
            <span className="support__label">{row.label}</span>
            <strong className="support__value">{row.value}</strong>
          </li>
        ))}
      </ul>

      <Link to="/support-tickets" className="support__cta">
        View all tickets
      </Link>
    </Card>
  );
}
