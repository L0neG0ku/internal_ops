import Card from "../../ui/Card/Card.jsx";
import Icon from "../../../icons/Icon.jsx";
import Sparkline from "../../charts/Sparkline/Sparkline.jsx";
import "./StatCard.css";

const toneColor = {
  brand: "var(--brand-600)",
  warning: "var(--warning)",
  success: "var(--success)",
  info: "var(--info)",
  danger: "var(--danger)",
};

export default function StatCard({
  label,
  value,
  delta,
  direction = "flat",
  tone,
  icon,
  series,
  loading,
}) {
  return (
    <Card className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__head">
        <span className="stat-card__icon">
          <Icon name={icon} size={20} />
        </span>
        <div className="stat-card__body">
          <p className="stat-card__label">{label}</p>
          <strong className="stat-card__value">
            {loading ? <span className="stat-card__placeholder" /> : value}
          </strong>
          <p className={`stat-card__delta stat-card__delta--${direction}`}>
            {direction !== "flat" ? (
              <Icon name={direction === "up" ? "trendUp" : "trendDown"} size={13} strokeWidth={2} />
            ) : null}
            {delta}
          </p>
        </div>
      </div>

      <Sparkline series={series} color={toneColor[tone]} />
    </Card>
  );
}
