import { useState } from "react";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import SelectPill from "../../ui/SelectPill/SelectPill.jsx";
import LineChart from "../../charts/LineChart/LineChart.jsx";
import Icon from "../../../icons/Icon.jsx";
import { revenue } from "../../../data/revenue.js";
import { formatCurrency } from "../../../utils/format.js";
import "./RevenueOverview.css";

const ranges = ["This Month", "Last Month", "This Quarter", "This Year"];

export default function RevenueOverview() {
  const [range, setRange] = useState(revenue.range);

  return (
    <Card className="revenue">
      <SectionHeader
        title="Revenue Overview"
        action={<SelectPill value={range} options={ranges} onChange={setRange} />}
      />

      <div className="revenue__body">
        <div className="revenue__summary">
          <p className="revenue__label">Total Revenue</p>
          <strong className="revenue__value">{formatCurrency(revenue.total)}</strong>
          <p className="revenue__change">
            <Icon name="trendUp" size={13} strokeWidth={2} />
            {revenue.changeLabel}
          </p>
        </div>

        <div className="revenue__chart">
          <LineChart
            points={revenue.points}
            ticks={revenue.axisTicks}
            xLabels={revenue.axisLabels}
          />
        </div>
      </div>
    </Card>
  );
}
