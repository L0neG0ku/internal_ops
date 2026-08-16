import Icon from "../../../icons/Icon.jsx";
import "./Checkbox.css";

export default function Checkbox({
  checked = false,
  indeterminate = false,
  onChange,
  label,
  text,
  ...rest
}) {
  return (
    <label className="checkbox">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange?.(event.target.checked)}
        aria-label={label}
        {...rest}
      />
      <span className={`checkbox__box ${indeterminate ? "is-indeterminate" : ""}`.trim()}>
        {indeterminate ? <span className="checkbox__dash" /> : <Icon name="check" size={12} strokeWidth={3} />}
      </span>
      {text ? <span className="checkbox__text">{text}</span> : null}
    </label>
  );
}
