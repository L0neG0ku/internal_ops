import { useState } from "react";
import useElementWidth from "../../../hooks/useElementWidth.js";
import { scale, smoothPath } from "../../../utils/chart.js";
import { compactIndian, formatCurrency } from "../../../utils/format.js";
import "./LineChart.css";

const PAD = { top: 12, right: 10, bottom: 24, left: 34 };

export default function LineChart({
  points,
  ticks,
  xLabels,
  height = 150,
  formatTick = compactIndian,
  formatValue = formatCurrency,
}) {
  const [ref, width] = useElementWidth(420);
  const [active, setActive] = useState(null);

  const minY = ticks[0];
  const maxY = ticks[ticks.length - 1];
  const plotLeft = PAD.left;
  const plotRight = width - PAD.right;
  const plotTop = PAD.top;
  const plotBottom = height - PAD.bottom;

  const coords = points.map((point, index) => ({
    ...point,
    x: scale(index, 0, points.length - 1, plotLeft, plotRight),
    y: scale(point.value, minY, maxY, plotBottom, plotTop),
  }));

  return (
    <div className="line-chart" ref={ref} style={{ height }}>
      <svg width={width} height={height} onMouseLeave={() => setActive(null)}>
        <defs>
          <linearGradient id="lineChartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-500)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--brand-500)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => {
          const y = scale(tick, minY, maxY, plotBottom, plotTop);
          return (
            <g key={tick}>
              <line className="line-chart__grid" x1={plotLeft} y1={y} x2={plotRight} y2={y} />
              <text className="line-chart__axis" x={plotLeft - 10} y={y + 3.5} textAnchor="end">
                {formatTick(tick)}
              </text>
            </g>
          );
        })}

        {/* A series needs two points to be a line. With none — the first
            render before the API answers — `smoothPath` returns "", and the
            area's `d` becomes " L 410 126 …", which the browser rejects with
            "Expected moveto path command". Drawing nothing is both correct
            and quiet. */}
        {coords.length > 1 ? (
          <>
            <path
              className="line-chart__area"
              d={`${smoothPath(coords)} L ${plotRight} ${plotBottom} L ${plotLeft} ${plotBottom} Z`}
            />
            <path className="line-chart__line" d={smoothPath(coords)} />
          </>
        ) : null}

        {coords.map((point, index) => (
          <circle
            key={point.id ?? point.label}
            className={`line-chart__dot ${active === index ? "is-active" : ""}`}
            cx={point.x}
            cy={point.y}
            r={active === index ? 5 : 3.4}
            onMouseEnter={() => setActive(index)}
          />
        ))}

        {xLabels.map((label, index) => (
          <text
            key={label}
            className="line-chart__axis"
            x={scale(index, 0, xLabels.length - 1, plotLeft, plotRight)}
            y={height - 6}
            textAnchor="middle"
          >
            {label}
          </text>
        ))}
      </svg>

      {active !== null ? (
        <div
          className="line-chart__tooltip"
          style={{ left: coords[active].x, top: coords[active].y - 12 }}
        >
          <strong>{formatValue(coords[active].value)}</strong>
          <span>{coords[active].label}</span>
        </div>
      ) : null}
    </div>
  );
}
