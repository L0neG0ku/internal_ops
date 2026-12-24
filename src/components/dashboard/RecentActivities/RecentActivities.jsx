import { Link } from "react-router-dom";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Icon from "../../../icons/Icon.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { relativeLabel } from "../../../lib/mappers.js";
import "./RecentActivities.css";

/**
 * The real platform feed, trimmed to the newest few. Was `data/activities.js`.
 * Same source as the Notifications screen, so the two cannot disagree.
 */
const LOOK = {
  safety: { icon: "alertTriangle", tone: "danger" },
  verification: { icon: "shieldCheck", tone: "brand" },
  admissions: { icon: "inbox", tone: "success" },
  support: { icon: "headset", tone: "info" },
  billing: { icon: "card", tone: "warning" },
  platform: { icon: "settings", tone: "neutral" },
};

export default function RecentActivities() {
  const { data } = useApiResource(
    (signal) => ops.activity({ per_page: 6 }, { signal }),
    []
  );
  const items = data ?? [];

  return (
    <Card className="activities">
      <SectionHeader
        title="Recent Activities"
        action={
          <Link to="/notifications" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </Link>
        }
      />

      {items.length ? (
        <ul className="activities__list">
          {items.map((item) => {
            const look = LOOK[item.category] || LOOK.platform;
            return (
              <li key={item.id} className={`activities__item tone-${look.tone}`}>
                <span className="activities__icon">
                  <Icon name={look.icon} size={15} />
                </span>
                <div className="activities__text">
                  <p className="activities__title">{item.title}</p>
                  <p className="activities__meta">
                    {[item.detail, item.actor_name].filter(Boolean).join(" \u00b7 ")}
                  </p>
                </div>
                <span className="activities__time">{relativeLabel(item.occurred_at)}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="activities__empty">Nothing has happened on the platform yet.</p>
      )}
    </Card>
  );
}
