import Icon from "../../../icons/Icon.jsx";
import "./TextField.css";

/** type: text | email | number | textarea | select */
export default function TextField({
  label,
  hint,
  type = "text",
  value,
  onChange,
  options = [],
  prefix,
  placeholder,
  rows = 3,
  disabled = false,
}) {
  return (
    <label className="field">
      {label ? <span className="field__label">{label}</span> : null}

      {type === "textarea" ? (
        <textarea
          className="field__control"
          value={value}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
        />
      ) : type === "select" ? (
        <span className="field__select">
          <select
            className="field__control"
            value={value}
            disabled={disabled}
            onChange={(event) => onChange?.(event.target.value)}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={15} />
        </span>
      ) : (
        <span className={`field__wrap ${prefix ? "has-prefix" : ""}`.trim()}>
          {prefix ? <span className="field__prefix">{prefix}</span> : null}
          <input
            className="field__control"
            type={type}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(event) => onChange?.(event.target.value)}
          />
        </span>
      )}

      {hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  );
}
