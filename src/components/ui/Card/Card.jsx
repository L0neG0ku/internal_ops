import "./Card.css";

export default function Card({ children, className = "", padded = true, ...rest }) {
  return (
    <section className={`card ${padded ? "card--padded" : ""} ${className}`.trim()} {...rest}>
      {children}
    </section>
  );
}
