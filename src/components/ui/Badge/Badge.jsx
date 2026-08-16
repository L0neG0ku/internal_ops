import "./Badge.css";

/** tone: brand | success | warning | danger | info | neutral */
export default function Badge({ children, tone = "brand", size = "md", className = "" }) {
  return (
    <span className={`badge badge--${tone} badge--${size} ${className}`.trim()}>{children}</span>
  );
}
