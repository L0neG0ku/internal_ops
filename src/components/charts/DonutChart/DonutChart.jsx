import { describeArc } from "../../../utils/chart.js";
import "./DonutChart.css";

export default function DonutChart({ segments, centerValue, centerLabel, size = 132, thickness = 18 }) {
  const radius = (size - thickness) / 2;
  const center = size / 2;
  const total = segments.reduce((sum, segment) => sum + segment.share, 0);
  const gap = 3;

  let cursor = 0;

  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          className="donut__track"
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={thickness}
        />
        {segments.map((segment) => {
          const sweep = (segment.share / total) * 360;
          const start = cursor + gap / 2;
          const end = cursor + sweep - gap / 2;
          cursor += sweep;

          return (
            <path
              key={segment.id}
              className="donut__segment"
              d={describeArc(center, center, radius, start, Math.max(start + 0.1, end))}
              stroke={segment.color}
              strokeWidth={thickness}
              strokeLinecap="butt"
            >
              <title>{`${segment.label}: ${segment.value}`}</title>
            </path>
          );
        })}
      </svg>

      <div className="donut__center">
        <strong>{centerValue}</strong>
        <span>{centerLabel}</span>
      </div>
    </div>
  );
}
