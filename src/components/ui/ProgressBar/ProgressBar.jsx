import "./ProgressBar.css";

export default function ProgressBar({ value, max = 100, tone = "brand", className = "" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={`progress progress--${tone} ${className}`.trim()}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <span className="progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
