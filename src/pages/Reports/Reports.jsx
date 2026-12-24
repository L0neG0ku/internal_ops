import { useMemo, useState } from "react";
import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import SectionHeader from "../../components/ui/SectionHeader/SectionHeader.jsx";
import StatTiles from "../../components/ui/StatTiles/StatTiles.jsx";
import SelectPill from "../../components/ui/SelectPill/SelectPill.jsx";
import EmptyState from "../../components/ui/EmptyState/EmptyState.jsx";
import LineChart from "../../components/charts/LineChart/LineChart.jsx";
import BarChart from "../../components/charts/BarChart/BarChart.jsx";
import DonutChart from "../../components/charts/DonutChart/DonutChart.jsx";
import RankedBars from "../../components/charts/RankedBars/RankedBars.jsx";
import FunnelChart from "../../components/charts/FunnelChart/FunnelChart.jsx";
import { ErrorState } from "../../components/ui/LoadState/LoadState.jsx";
import useApiResource from "../../hooks/useApiResource.js";
import * as ops from "../../api/ops.js";
import { compactPaise, formatPaise } from "../../utils/format.js";
import { humanEnum } from "../../lib/mappers.js";
import { toSegments } from "../../utils/palette.js";
import { monthPoints, ticksFor } from "../../utils/series.js";
import "./Reports.css";

/**
 * Platform analytics, on real rows.
 *
 * This screen used to run on `src/data/reports.js` — a generated revenue
 * curve, a generated funnel, generated churn. Everything here is now counted
 * from the database, which means some of it will read as small and flat at
 * launch. That is the correct behaviour and the reason the mock had to go: a
 * chart that looks healthy regardless of what happened is worse than no
 * chart, because people make decisions on it.
 *
 * Two things from the old screen are deliberately absent rather than
 * reimplemented:
 *
 *   - **Churn.** Nothing records a centre leaving. The old bars were
 *     invented, and a churn number nobody can reproduce is worse than an
 *     empty space where one should be.
 *   - **A "views" funnel stage.** No listing view is counted anywhere, so
 *     every conversion rate below that stage would have been arithmetic on
 *     a number that does not exist.
 */

const RANGES = ["Last 7 days", "Last 30 days", "Last 90 days", "Last 12 months"];
const RANGE_VALUES = {
  "Last 7 days": "7d",
  "Last 30 days": "30d",
  "Last 90 days": "90d",
  "Last 12 months": "12m",
};

const plain = (value) => Number(value || 0).toLocaleString("en-IN");

export default function Reports() {
  const [range, setRange] = useState(RANGES[1]);
  const rangeKey = RANGE_VALUES[range];

  const { data, loading, error, reload } = useApiResource(
    (signal) => ops.reports(rangeKey, { signal }),
    [rangeKey]
  );

  const tiles = useMemo(() => {
    if (!data) return [];
    const h = data.headline;
    return [
      {
        id: "centres",
        label: "Live Centres",
        value: plain(h.live_centres),
        note: `${plain(h.total_centres)} registered`,
        tone: "brand",
        icon: "building",
      },
      {
        id: "parents",
        label: "Parents",
        value: plain(h.parents),
        note: `${plain(h.new_parents)} this period`,
        delta: h.new_parents_delta,
        direction: h.new_parents_delta > 0 ? "up" : h.new_parents_delta < 0 ? "down" : "flat",
        tone: "info",
        icon: "users",
      },
      {
        id: "applications",
        label: "Applications",
        value: plain(h.applications),
        note: "families applying through Kribble",
        delta: h.applications_delta,
        direction:
          h.applications_delta > 0 ? "up" : h.applications_delta < 0 ? "down" : "flat",
        tone: "success",
        icon: "inbox",
      },
      {
        id: "enrolled",
        label: "Active Enrolments",
        value: plain(h.active_enrolments),
        note: `${plain(h.children)} children on the platform`,
        tone: "brand",
        icon: "userCheck",
      },
      {
        id: "collected",
        label: "Fees Collected",
        value: formatPaise(h.collected_paise),
        // Named precisely: this is money centres collected from families,
        // not money Kribble received.
        note: "centres from families, this period",
        delta: h.collected_delta,
        direction: h.collected_delta > 0 ? "up" : h.collected_delta < 0 ? "down" : "flat",
        tone: "success",
        icon: "card",
      },
    ];
  }, [data]);

  if (error) {
    return (
      <div className="page">
        <PageHeader title="Reports & Analytics" />
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page">
        <PageHeader
          title="Reports & Analytics"
          subtitle="Counting what actually happened across the platform."
        />
        <Card>
          <p className="reports__loading" role="status">
            Counting…
          </p>
        </Card>
      </div>
    );
  }

  const { headline, series, funnel, top_cities: cities, centre_mix: mix } = data;

  // Objects, not numbers: LineChart reads `point.value`. Twelve months,
  // not thirteen: both charts key on the label, and "Dec" would repeat.
  const revenuePoints = monthPoints(series.collected);
  const applicationPoints = monthPoints(series.applications);
  const centreBars = monthPoints(series.centres, 6);

  const nothingYet =
    headline.applications === 0 &&
    headline.collected_paise === 0 &&
    headline.total_centres === 0;

  return (
    <div className="page">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Counted from the database. Nothing on this page is estimated."
        actions={
          <SelectPill
            value={range}
            options={RANGES}
            onChange={setRange}
            size="md"
            leadingIcon="calendar"
          />
        }
      />

      <StatTiles tiles={tiles} />

      {nothingYet ? (
        <Card>
          <EmptyState
            icon="barChart"
            title="Nothing to report yet"
            description="No centres, applications or payments have been recorded. These charts fill in as the platform is used — they are counted, never estimated."
          />
        </Card>
      ) : null}

      <div className="reports__grid">
        <Card className="reports__wide">
          <SectionHeader
            title="Fees Collected"
            action={
              <span className="reports__hint">
                What centres collected from families, by month
              </span>
            }
          />
          <LineChart
            points={revenuePoints}
            ticks={ticksFor(revenuePoints.map((p) => p.value))}
            xLabels={revenuePoints.map((p) => p.label)}
            formatTick={compactPaise}
            formatValue={formatPaise}
          />
        </Card>

        <Card>
          <SectionHeader
            title="Admissions Funnel"
            action={<span className="reports__hint">{range.toLowerCase()}</span>}
          />
          <FunnelChart
            steps={funnel
              .filter((stage) => !stage.aside)
              .map((stage) => ({
                id: stage.stage,
                label: stage.stage,
                value: stage.count,
              }))}
          />
          {funnel
            .filter((stage) => stage.aside)
            .map((stage) => (
              <p key={stage.stage} className="reports__aside">
                {plain(stage.count)} declined — not a step families pass through, so it
                sits outside the funnel.
              </p>
            ))}
        </Card>

        <Card className="reports__wide">
          <SectionHeader
            title="Applications"
            action={<span className="reports__hint">per month</span>}
          />
          <LineChart
            points={applicationPoints}
            ticks={ticksFor(applicationPoints.map((p) => p.value))}
            xLabels={applicationPoints.map((p) => p.label)}
            formatTick={plain}
            formatValue={plain}
          />
        </Card>

        <Card>
          <SectionHeader title="Centres by Status" />
          {mix.length ? (
            <DonutChart
              segments={toSegments(
                mix.map((row) => ({
                  id: row.status,
                  label: humanEnum(row.status),
                  value: row.count,
                }))
              )}
              centerValue={plain(mix.reduce((sum, row) => sum + row.count, 0))}
              centerLabel="centres"
            />
          ) : (
            <p className="reports__empty">No centres registered yet.</p>
          )}
        </Card>

        <Card>
          <SectionHeader title="New Centres" action={<span className="reports__hint">per month</span>} />
          <BarChart
            bars={centreBars}
            max={Math.max(...centreBars.map((b) => b.value), 1)}
            ticks={ticksFor(centreBars.map((b) => b.value), 2)}
          />
        </Card>

        <Card>
          <SectionHeader title="Top Cities" action={<span className="reports__hint">by centres</span>} />
          {cities.length ? (
            <RankedBars
              items={cities.map((row) => ({
                id: row.city,
                label: row.city,
                value: row.centres,
                display: `${plain(row.centres)} · ${plain(row.published)} live`,
              }))}
            />
          ) : (
            <p className="reports__empty">No centres registered yet.</p>
          )}
        </Card>

        <Card>
          <SectionHeader title="Verification" action={<span className="reports__hint">against target</span>} />
          <ul className="reports__facts">
            <li>
              <span>Decided this period</span>
              <strong>{plain(data.verification.decided)}</strong>
            </li>
            <li>
              <span>Waiting now</span>
              <strong>{plain(data.verification.pending)}</strong>
            </li>
            <li className={data.verification.late ? "is-bad" : undefined}>
              <span>Past the {data.verification.sla_hours}h target</span>
              <strong>{plain(data.verification.late)}</strong>
            </li>
            <li>
              <span>Average time to decide</span>
              <strong>
                {data.verification.average_hours === null
                  ? "—"
                  : `${data.verification.average_hours}h`}
              </strong>
            </li>
          </ul>
        </Card>

        <Card>
          <SectionHeader title="Support" action={<span className="reports__hint">against target</span>} />
          <ul className="reports__facts">
            <li>
              <span>Raised this period</span>
              <strong>{plain(data.support.raised)}</strong>
            </li>
            <li>
              <span>Resolved this period</span>
              <strong>{plain(data.support.resolved)}</strong>
            </li>
            <li className={data.support.awaiting_first_reply ? "is-bad" : undefined}>
              <span>Nobody has replied yet</span>
              <strong>{plain(data.support.awaiting_first_reply)}</strong>
            </li>
            <li>
              <span>Average first reply (target {data.support.target_hours}h)</span>
              <strong>
                {data.support.average_first_reply_hours === null
                  ? "—"
                  : `${data.support.average_first_reply_hours}h`}
              </strong>
            </li>
          </ul>
        </Card>

        <Card className="reports__wide">
          <SectionHeader
            title="Invoicing"
            action={<span className="reports__hint">centres to families, all time</span>}
          />
          <ul className="reports__facts reports__facts--row">
            <li>
              <span>Paid</span>
              <strong>{formatPaise(data.invoices.paid_paise)}</strong>
              <small>{plain(data.invoices.paid_count)} invoices</small>
            </li>
            <li>
              <span>Outstanding</span>
              <strong>{formatPaise(data.invoices.outstanding_paise)}</strong>
              <small>{plain(data.invoices.outstanding_count)} invoices</small>
            </li>
            <li className={data.invoices.overdue_count ? "is-bad" : undefined}>
              <span>Overdue</span>
              <strong>{formatPaise(data.invoices.overdue_paise)}</strong>
              <small>{plain(data.invoices.overdue_count)} invoices</small>
            </li>
          </ul>
        </Card>
      </div>

      {loading ? (
        <p className="reports__refreshing" role="status">
          Updating…
        </p>
      ) : null}
    </div>
  );
}
