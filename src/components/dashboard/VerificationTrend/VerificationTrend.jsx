import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import BarChart from "../../charts/BarChart/BarChart.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { monthPoints, ticksFor } from "../../../utils/series.js";
import "./VerificationTrend.css";

/**
 * New centres registering, by month. Was `data/verifications.js`.
 *
 * The range picker is gone rather than left as a control that does nothing.
 * The old one offered "This Week / Last Week / This Month" over a fixed
 * array of seven invented days — switching it changed the label and not one
 * bar. A picker that does not filter is worse than no picker, because it
 * makes the reader believe they are looking at the range it names.
 */
export default function VerificationTrend() {
  const { data } = useApiResource((signal) => ops.reports("12m", { signal }), []);

  const bars = monthPoints(data?.series?.centres, 6);
  const peak = Math.max(...bars.map((bar) => bar.value), 1);

  return (
    <Card className="verification-trend">
      <SectionHeader
        title="New Centres"
        action={<span className="verification-trend__hint">last 6 months</span>}
      />
      <BarChart bars={bars} max={peak} ticks={ticksFor(bars.map((b) => b.value), 2)} />
    </Card>
  );
}
