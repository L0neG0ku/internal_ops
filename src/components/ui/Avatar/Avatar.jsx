import "./Avatar.css";

/** Initials avatar — no images needed, no network calls. */
export default function Avatar({ initials, tone = "brand", size = 36, className = "" }) {
  return (
    <span
      className={`avatar avatar--${tone} ${className}`.trim()}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {initials}
    </span>
  );
}
