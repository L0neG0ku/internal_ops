import "./ReviewTimeline.css";

export default function ReviewTimeline({ entries }) {
  return (
    <ol className="timeline">
      {entries.map((entry) => (
        <li key={entry.id} className={`timeline__item tone-${entry.tone}`}>
          <span className="timeline__dot" />
          <span className="timeline__label">{entry.label}</span>
          <span className="timeline__time">
            {entry.date} {entry.time}
          </span>
        </li>
      ))}
    </ol>
  );
}
