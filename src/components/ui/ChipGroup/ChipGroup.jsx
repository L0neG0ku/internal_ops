import "./ChipGroup.css";

/** chips: [{ id, label, count }] */
export default function ChipGroup({ chips, active, onChange }) {
  return (
    <div className="chip-group">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className={`chip ${active === chip.id ? "is-active" : ""}`.trim()}
          onClick={() => onChange(chip.id)}
        >
          {chip.label}
          {chip.count !== undefined ? <span>{chip.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
