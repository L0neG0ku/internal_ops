import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import LineChart from "../../charts/LineChart/LineChart.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { compactPaise, formatPaise } from "../../../utils/format.js";
import { monthPoints, ticksFor } from "../../../utils/series.js";
import "./RevenueOverview.css";

/**
 * Fees centres collected from families, by month. Was `data/revenue.js`.
 *
 * Renamed from "Revenue" deliberately. This is not Kribble's revenue — it is
 * money that moved between a centre and a family, and Kribble's cut of it is
 * a commission shown separately on the Subscriptions screen. Calling it
 * "revenue" on the dashboard was the single most misleading label here.
 *
 * The range picker is gone rather than kept as a control that does nothing:
 * the series is twelve months, and offering "This Quarter" without filtering
 * anything is a button that lies.
 */
export default function RevenueOverview() {
  const { data } = useApiResource((signal) => ops.reports("12m", { signal }), []);

  const points = monthPoints(data?.series?.collected);
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const ticks = ticksFor(points.map((p) => p.value));

  return (
    <Card className="revenue">
      <SectionHeader
        title="Fees Collected"
        action={<span className="revenue__hint">centres from families · 12 months</span>}
      />

      <div className="revenue__body">
        <div className="revenue__summary">
          <p className="revenue__label">Collected, 12 months</p>
          <strong className="revenue__value">{formatPaise(total)}</strong>
          <p className="revenue__change">
            Kribble&apos;s commission on this is shown under Subscriptions.
          </p>
        </div>

        <div className="revenue__chart">
          <LineChart
            points={points}
            ticks={ticks}
            xLabels={points.map((p) => p.label)}
            formatTick={compactPaise}
            formatValue={formatPaise}
          />
        </div>
      </div>
    </Card>
  );
}
