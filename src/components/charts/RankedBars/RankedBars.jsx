import ProgressBar from "../../ui/ProgressBar/ProgressBar.jsx";
import "./RankedBars.css";

/** items: [{ id, label, value, display }] — the horizontal "top N" list. */
export default function RankedBars({ items, formatValue = (value) => value }) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ul className="ranked-bars">
      {items.map((item) => (
        <li key={item.id}>
          <span className="ranked-bars__label">{item.label}</span>
          <ProgressBar value={item.value} max={max} />
          <span className="ranked-bars__value">{item.display ?? formatValue(item.value)}</span>
        </li>
      ))}
    </ul>
  );
}
