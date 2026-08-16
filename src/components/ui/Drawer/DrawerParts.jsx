import Icon from "../../../icons/Icon.jsx";

/** Building blocks shared by every drawer, so panels stay visually identical. */

export function DrawerEntity({ icon, tone = "brand", title, subtitle, badge }) {
  return (
    <div className="drawer-entity">
      <span className={`drawer-entity__logo tone-${tone}`}>
        <Icon name={icon} size={20} />
      </span>
      <div className="drawer-entity__text">
        <h4>{title}</h4>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {badge}
    </div>
  );
}

export function DrawerSection({ title, action, children }) {
  return (
    <section className="drawer-section">
      <header className="drawer-section__head">
        <h3>{title}</h3>
        {action}
      </header>
      {children}
    </section>
  );
}

export function DrawerField({ label, value }) {
  return (
    <div className="drawer-field">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function DrawerFields({ children }) {
  return <div className="drawer-fields">{children}</div>;
}
