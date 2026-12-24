import useElementWidth from "../../../hooks/useElementWidth.js";
import { scale } from "../../../utils/chart.js";
import "./BarChart.css";

const PAD = { top: 10, right: 4, bottom: 22, left: 26 };

export default function BarChart({ bars, max, ticks = [0, 20, 40, 60, 80], height = 150 }) {
  const [ref, width] = useElementWidth(260);

  const plotLeft = PAD.left;
  const plotRight = width - PAD.right;
  const plotTop = PAD.top;
  const plotBottom = height - PAD.bottom;

  const slot = (plotRight - plotLeft) / bars.length;
  const barWidth = Math.min(22, slot * 0.55);

  return (
    <div className="bar-chart" ref={ref} style={{ height }}>
      <svg width={width} height={height}>
        {ticks.map((tick) => {
          const y = scale(tick, 0, max, plotBottom, plotTop);
          return (
            <g key={tick}>
              <line className="bar-chart__grid" x1={plotLeft} y1={y} x2={plotRight} y2={y} />
              <text className="bar-chart__axis" x={plotLeft - 8} y={y + 3.5} textAnchor="end">
                {tick}
              </text>
            </g>
          );
        })}

        {bars.map((bar, index) => {
          const x = plotLeft + slot * index + (slot - barWidth) / 2;
          const y = scale(bar.value, 0, max, plotBottom, plotTop);
          return (
            <g key={bar.id ?? bar.label} className="bar-chart__group">
              <rect
                className="bar-chart__bar"
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(2, plotBottom - y)}
                rx="4"
              />
              <text
                className="bar-chart__axis"
                x={x + barWidth / 2}
                y={height - 6}
                textAnchor="middle"
              >
                {bar.label}
              </text>
              <title>{`${bar.label}: ${bar.value} verifications`}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
