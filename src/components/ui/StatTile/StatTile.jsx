import Card from "../Card/Card.jsx";
import Icon from "../../../icons/Icon.jsx";
import "./StatTile.css";

/**
 * Flat KPI tile used on the list pages (no sparkline, unlike the dashboard).
 * direction: up | down | flat
 */
export default function StatTile({ label, value, note, direction = "flat", tone = "brand", icon }) {
  return (
    <Card className={`stat-tile stat-tile--${tone}`}>
      <div className="stat-tile__head">
        <span className="stat-tile__icon">
          <Icon name={icon} size={19} />
        </span>
        <p className="stat-tile__label">{label}</p>
      </div>

      <strong className="stat-tile__value">{value}</strong>

      {note ? (
        <p className={`stat-tile__note stat-tile__note--${direction}`}>
          {direction !== "flat" ? (
            <Icon name={direction === "up" ? "trendUp" : "trendDown"} size={13} strokeWidth={2} />
          ) : null}
          {note}
        </p>
      ) : null}
    </Card>
  );
}
