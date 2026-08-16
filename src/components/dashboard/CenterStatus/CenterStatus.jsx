import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Icon from "../../../icons/Icon.jsx";
import { centerStatus } from "../../../data/centers.js";
import "./CenterStatus.css";

export default function CenterStatus() {
  return (
    <Card className="center-status">
      <SectionHeader
        title="Center Status"
        action={
          <button type="button" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </button>
        }
      />

      <ul className="center-status__grid">
        {centerStatus.map((item) => (
          <li key={item.id} className={`center-status__item tone-${item.tone}`}>
            <span className="center-status__icon">
              <Icon name={item.icon} size={19} />
            </span>
            <p className="center-status__label">{item.label}</p>
            <strong className="center-status__value">{item.value}</strong>
            <span className="center-status__share">{item.share}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
