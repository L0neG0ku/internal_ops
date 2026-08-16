import Icon from "../../../icons/Icon.jsx";
import "./EmptyState.css";

export default function EmptyState({ icon = "search", title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon">
        <Icon name={icon} size={22} />
      </span>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}
