import { useState } from "react";
import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import SectionHeader from "../../components/ui/SectionHeader/SectionHeader.jsx";
import StatTiles from "../../components/ui/StatTiles/StatTiles.jsx";
import SelectPill from "../../components/ui/SelectPill/SelectPill.jsx";
import Button from "../../components/ui/Button/Button.jsx";
import LineChart from "../../components/charts/LineChart/LineChart.jsx";
import BarChart from "../../components/charts/BarChart/BarChart.jsx";
import DonutChart from "../../components/charts/DonutChart/DonutChart.jsx";
import RankedBars from "../../components/charts/RankedBars/RankedBars.jsx";
import FunnelChart from "../../components/charts/FunnelChart/FunnelChart.jsx";
import { compactIndian, formatCurrency } from "../../utils/format.js";
import {
  acquisitionFunnel,
  churnBars,
  getReportData,
  planMix,
  reportHeadline,
  reportRanges,
  topCitiesReport,
} from "../../data/reports.js";
import "./Reports.css";

const plainNumber = (value) => value.toLocaleString("en-IN");

export default function Reports() {
  const [range, setRange] = useState(reportRanges[0]);
  const data = getReportData(range);

  const tiles = reportHeadline.map((tile) => ({
    ...tile,
    value: tile.currency ? formatCurrency(tile.value) : String(tile.value),
  }));

  const maxVerification = Math.max(...data.verifications.map((bar) => bar.value));
  const verificationTicks = [0, Math.round(maxVerification / 2), maxVerification];
  const maxChurn = Math.max(...churnBars.map((bar) => bar.value));

  return (
    <div className="page">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Revenue, acquisition and operations performance across the platform."
        actions={
          <>
            <SelectPill value={range} options={reportRanges} onChange={setRange} size="md" leadingIcon="calendar" />
            <Button icon="download">Export</Button>
          </>
        }
      />

      <StatTiles tiles={tiles} />

      <div className="reports__grid">
        <Card className="reports__wide">
          <SectionHeader
            title="Revenue Trend"
            action={<span className="reports__hint">Listing plans + commission</span>}
          />
          <LineChart
            points={data.revenue.points}
            ticks={data.revenue.ticks}
            xLabels={data.revenue.labels}
            height={190}
          />
        </Card>

        <Card>
          <SectionHeader title="Onboarding Funnel" />
          <FunnelChart steps={acquisitionFunnel} />
        </Card>

        <Card>
          <SectionHeader
            title="Verification Throughput"
            action={<span className="reports__hint">Applications decided</span>}
          />
          <BarChart bars={data.verifications} max={maxVerification} ticks={verificationTicks} height={180} />
        </Card>

        <Card>
          <SectionHeader title="Plan Mix" />
          <div className="reports__donut">
            <DonutChart
              segments={planMix}
              centerValue={`${planMix[0].share}%`}
              centerLabel="Premium"
              size={128}
            />
            <ul className="reports__legend">
              {planMix.map((segment) => (
                <li key={segment.id}>
                  <span style={{ background: segment.color }} />
                  <span className="reports__legend-label">{segment.label}</span>
                  <strong>
                    {segment.value} <em>({segment.share}%)</em>
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card>
          <SectionHeader title="Centers by City" />
          <RankedBars items={topCitiesReport} />
        </Card>

        <Card>
          <SectionHeader
            title="Enrolment Growth"
            action={<span className="reports__hint">Children enrolled</span>}
          />
          <LineChart
            points={data.enrolment}
            ticks={[0, 25000, 50000]}
            xLabels={data.enrolment.map((point) => point.label)}
            height={180}
            formatTick={compactIndian}
            formatValue={plainNumber}
          />
        </Card>

        <Card>
          <SectionHeader
            title="Cancellations"
            action={<span className="reports__hint">Listing plans lost</span>}
          />
          <BarChart bars={churnBars} max={maxChurn} ticks={[0, Math.round(maxChurn / 2), maxChurn]} height={180} />
        </Card>
      </div>
    </div>
  );
}
