import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Icon from "../../../icons/Icon.jsx";
import { quickLinks } from "../../../data/quickLinks.js";
import "./QuickLinks.css";

export default function QuickLinks() {
  return (
    <Card className="quick-links">
      <SectionHeader title="Quick Links" />

      <ul className="quick-links__grid">
        {quickLinks.map((link) => (
          <li key={link.id}>
            <button type="button" className={`quick-links__btn tone-${link.tone}`}>
              <span className="quick-links__icon">
                <Icon name={link.icon} size={16} />
              </span>
              <span className="quick-links__label">{link.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
