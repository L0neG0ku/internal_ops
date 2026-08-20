import Checkbox from "../../ui/Checkbox/Checkbox.jsx";
import "./StageChecklist.css";

/**
 * The four manual checks a reviewer works through: the call, the site
 * inspection, the document/bank check and staff background checks.
 *
 * Each tick is a PATCH of its own, so a half-finished review survives the
 * reviewer closing their laptop. All four must be complete before the API
 * will let anyone approve.
 */
export default function StageChecklist({ stages, disabled, busyId, onToggle }) {
  const done = stages.filter((stage) => stage.completed).length;

  return (
    <div className="stages">
      <p className="stages__progress">
        <span className="stages__bar">
          <span style={{ width: `${(done / Math.max(stages.length, 1)) * 100}%` }} />
        </span>
        {done} of {stages.length} complete
      </p>

      <ul className="stages__list">
        {stages.map((stage) => (
          <li
            key={stage.id}
            className={`stages__item ${stage.completed ? "is-done" : ""} ${
              busyId === stage.id ? "is-busy" : ""
            }`.trim()}
          >
            <Checkbox
              checked={stage.completed}
              disabled={disabled || busyId === stage.id}
              onChange={(checked) => onToggle(stage.id, checked)}
              label={stage.title}
            />
            <span className="stages__title">{stage.title}</span>
            {stage.completedAt ? (
              <time dateTime={stage.completedAt}>
                {new Date(stage.completedAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </time>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
