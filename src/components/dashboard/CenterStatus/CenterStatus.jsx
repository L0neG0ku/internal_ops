import { Link } from "react-router-dom";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Icon from "../../../icons/Icon.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import "./CenterStatus.css";

export default function CenterStatus() {
  const { data: stats } = useApiResource((signal) => ops.daycareStats({ signal }), []);

  const total = stats?.total || 0;
  const share = (value) => (total ? `${Math.round((value / total) * 100)}%` : "—");

  const items = [
    {
      id: "published",
      label: "Published",
      value: stats?.published,
      icon: "checkCircle",
      tone: "info",
    },
    {
      id: "review",
      label: "Awaiting Decision",
      value: stats?.awaiting_decision,
      icon: "clock",
      tone: "warning",
    },
    {
      id: "draft",
      label: "Drafts",
      value: stats?.draft,
      icon: "pauseCircle",
      tone: "danger",
    },
  ];

  return (
    <Card className="center-status">
      <SectionHeader
        title="Center Status"
        action={
          <Link to="/centers" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </Link>
        }
      />

      <ul className="center-status__grid">
        {items.map((item) => (
          <li key={item.id} className={`center-status__item tone-${item.tone}`}>
            <span className="center-status__icon">
              <Icon name={item.icon} size={19} />
            </span>
            <p className="center-status__label">{item.label}</p>
            <strong className="center-status__value">
              {item.value === undefined ? "—" : item.value.toLocaleString("en-IN")}
            </strong>
            <span className="center-status__share">
              {item.value === undefined ? "" : share(item.value)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
