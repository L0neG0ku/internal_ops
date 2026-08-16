import Icon from "../../../icons/Icon.jsx";
import "./Button.css";

/**
 * variant: primary | secondary | ghost | success | warning | danger
 * size: sm | md
 */
export default function Button({
  children,
  variant = "secondary",
  size = "md",
  icon,
  trailingIcon,
  className = "",
  ...rest
}) {
  return (
    <button
      type="button"
      className={`btn btn--${variant} btn--${size} ${className}`.trim()}
      {...rest}
    >
      {icon ? <Icon name={icon} size={size === "sm" ? 14 : 16} /> : null}
      {children}
      {trailingIcon ? <Icon name={trailingIcon} size={size === "sm" ? 14 : 16} /> : null}
    </button>
  );
}
