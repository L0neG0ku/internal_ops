import "./SectionHeader.css";

export default function SectionHeader({ title, badge, action, className = "" }) {
  return (
    <header className={`section-header ${className}`.trim()}>
      <div className="section-header__title">
        <h2>{title}</h2>
        {badge}
      </div>
      {action ? <div className="section-header__action">{action}</div> : null}
    </header>
  );
}
