import Icon from "../../../icons/Icon.jsx";
import "./FilterSelect.css";

/** Native select styled to match the filter bar. `options` are plain strings. */
export default function FilterSelect({ label, value, options, onChange, icon }) {
  const isActive = value !== options[0];

  return (
    <label className={`filter-select ${isActive ? "is-active" : ""}`.trim()}>
      {icon ? <Icon name={icon} size={15} className="filter-select__lead" /> : null}
      <span className="filter-select__value">{isActive ? value : label}</span>
      <Icon name="chevronDown" size={15} className="filter-select__chevron" />
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
