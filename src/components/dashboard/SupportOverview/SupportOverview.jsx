import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Icon from "../../../icons/Icon.jsx";
import { supportSummary } from "../../../data/support.js";
import "./SupportOverview.css";

export default function SupportOverview() {
  return (
    <Card className="support">
      <SectionHeader
        title="Support Overview"
        action={
          <button type="button" className="link-action">
            View all
          </button>
        }
      />

      <ul className="support__list">
        {supportSummary.map((row) => (
          <li key={row.id} className={`support__row tone-${row.tone}`}>
            <span className="support__icon">
              <Icon name={row.icon} size={17} />
            </span>
            <span className="support__label">{row.label}</span>
            <strong className="support__value">{row.value}</strong>
          </li>
        ))}
      </ul>

      <button type="button" className="support__cta">
        View all tickets
      </button>
    </Card>
  );
}
