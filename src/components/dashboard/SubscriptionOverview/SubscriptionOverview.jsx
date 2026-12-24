import { Link } from "react-router-dom";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import DonutChart from "../../charts/DonutChart/DonutChart.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { toSegments } from "../../../utils/palette.js";
import "./SubscriptionOverview.css";

/**
 * Which centres are on which listing plan, counted.
 *
 * Was `data/subscriptions.js`. Empty until plans exist, and it says so
 * rather than drawing a donut of nothing.
 */
export default function SubscriptionOverview() {
  const { data: report } = useApiResource((signal) => ops.reports("30d", { signal }), []);
  const { data: summary } = useApiResource((signal) => ops.billingSummary({ signal }), []);

  const mix = report?.subscriptions ?? [];
  const total = mix.reduce((sum, row) => sum + row.centres, 0);

  // toSegments adds `share` and `color`, both of which DonutChart needs:
  // without them it draws a grey ring and divides by zero.
  const segments = toSegments(
    mix.map((row) => ({ id: row.plan, label: row.plan, value: row.centres }))
  );

  return (
    <Card className="subscriptions">
      <SectionHeader
        title="Subscription Overview"
        action={
          <Link to="/subscriptions" className="link-action">
            View report
          </Link>
        }
      />

      {segments.length ? (
        <div className="subscriptions__body">
          <DonutChart segments={segments} centerValue={String(total)} centerLabel="centres" />

          <ul className="subscriptions__legend">
            {segments.map((segment) => (
              <li key={segment.id}>
                <span
                  className="subscriptions__swatch"
                  style={{ background: segment.color }}
                />
                <span className="subscriptions__legend-label">{segment.label}</span>
                <span className="subscriptions__legend-value">
                  {segment.value}{" "}
                  <em>({total ? Math.round((segment.value / total) * 100) : 0}%)</em>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="subscriptions__empty">
          No centre is on a listing plan yet.
          {summary?.centres_without_a_plan
            ? ` ${summary.centres_without_a_plan} published centre${
                summary.centres_without_a_plan === 1 ? " is" : "s are"
              } unpriced.`
            : ""}
        </p>
      )}
    </Card>
  );
}
