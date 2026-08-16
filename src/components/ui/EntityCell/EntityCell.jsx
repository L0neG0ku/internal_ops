import Icon from "../../../icons/Icon.jsx";
import Avatar from "../Avatar/Avatar.jsx";
import "./EntityCell.css";

/**
 * The two-line "logo + name + sub-label" cell used in every table.
 * Pass either `icon` (renders a tinted tile) or `initials` (renders an avatar).
 */
export default function EntityCell({ icon, initials, tone = "brand", title, subtitle, extra }) {
  return (
    <div className="entity-cell">
      {icon ? (
        <span className={`entity-cell__mark tone-${tone}`}>
          <Icon name={icon} size={16} />
        </span>
      ) : (
        <Avatar initials={initials} tone={tone} size={30} />
      )}

      <span className="entity-cell__text">
        <strong>{title}</strong>
        {subtitle ? <small>{subtitle}</small> : null}
        {extra ? <small>{extra}</small> : null}
      </span>
    </div>
  );
}
