import useElementWidth from "../../../hooks/useElementWidth.js";
import { scale, smoothPath } from "../../../utils/chart.js";
import "./Sparkline.css";

export default function Sparkline({ series, color = "var(--brand-600)", height = 38 }) {
  const [ref, width] = useElementWidth(180);

  // Live API figures come without history, so a card may have no series at
  // all. Reserve the same vertical space so the row of cards stays aligned.
  if (!series || series.length < 2) {
    return <div className="sparkline" style={{ height }} />;
  }

  const min = Math.min(...series);
  const max = Math.max(...series);
  const pad = 4;

  const points = series.map((value, index) => ({
    x: scale(index, 0, series.length - 1, 1, width - 1),
    y: scale(value, min, max, height - pad, pad),
  }));

  return (
    <div className="sparkline" ref={ref} style={{ height }}>
      <svg width={width} height={height} role="presentation">
        <path d={smoothPath(points)} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}
