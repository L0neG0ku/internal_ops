import "./FunnelChart.css";

/**
 * steps: [{ id, label, value }] — each bar is drawn relative to the first
 * step, with the drop-off from the previous step called out on the right.
 */
export default function FunnelChart({ steps }) {
  const top = steps[0]?.value || 1;

  return (
    <ol className="funnel">
      {steps.map((step, index) => {
        const share = (step.value / top) * 100;
        const previous = index === 0 ? null : steps[index - 1].value;
        const conversion = previous ? Math.round((step.value / previous) * 100) : null;

        return (
          <li key={step.id} className="funnel__step">
            <div className="funnel__meta">
              <span className="funnel__label">{step.label}</span>
              <span className="funnel__value">
                {step.value.toLocaleString("en-IN")}
                {conversion !== null ? <em>{conversion}%</em> : null}
              </span>
            </div>
            <div className="funnel__track">
              <span className="funnel__fill" style={{ width: `${share}%` }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
