import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Badge from "../../ui/Badge/Badge.jsx";
import Icon from "../../../icons/Icon.jsx";
import { announcement } from "../../../data/announcements.js";
import "./Announcements.css";

export default function Announcements() {
  return (
    <Card className="announcements">
      <SectionHeader title="Announcements" action={<Badge tone="danger" size="sm">{announcement.tag}</Badge>} />

      <div className="announcements__body">
        <span className="announcements__icon">
          <Icon name="megaphone" size={18} />
        </span>
        <div>
          <h3 className="announcements__title">{announcement.title}</h3>
          <p className="announcements__text">{announcement.body}</p>
        </div>
      </div>

      <button type="button" className="announcements__link">
        {announcement.linkLabel}
        <Icon name="arrowRight" size={14} />
      </button>
    </Card>
  );
}
