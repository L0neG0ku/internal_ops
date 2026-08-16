import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import DonutChart from "../../charts/DonutChart/DonutChart.jsx";
import { subscriptionSummary } from "../../../data/subscriptions.js";
import "./SubscriptionOverview.css";

export default function SubscriptionOverview() {
  const { segments, centerValue, centerLabel } = subscriptionSummary;

  return (
    <Card className="subscriptions">
      <SectionHeader
        title="Subscription Overview"
        action={
          <button type="button" className="link-action">
            View report
          </button>
        }
      />

      <div className="subscriptions__body">
        <DonutChart segments={segments} centerValue={centerValue} centerLabel={centerLabel} />

        <ul className="subscriptions__legend">
          {segments.map((segment) => (
            <li key={segment.id}>
              <span className="subscriptions__swatch" style={{ background: segment.color }} />
              <span className="subscriptions__legend-label">{segment.label}</span>
              <span className="subscriptions__legend-value">
                {segment.value} <em>({segment.share}%)</em>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
