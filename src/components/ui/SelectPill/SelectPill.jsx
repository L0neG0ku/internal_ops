import Icon from "../../../icons/Icon.jsx";
import "./SelectPill.css";

/**
 * The small "This Month ⌄" style control.
 * Purely presentational — it opens a native select for real filtering.
 */
export default function SelectPill({ value, options = [], onChange, leadingIcon, size = "sm" }) {
  return (
    <label className={`select-pill select-pill--${size}`}>
      {leadingIcon ? <Icon name={leadingIcon} size={15} className="select-pill__lead" /> : null}
      <span className="select-pill__value">{value}</span>
      <Icon name="chevronDown" size={15} className="select-pill__chevron" />
      <select
        className="select-pill__native"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        aria-label={value}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
