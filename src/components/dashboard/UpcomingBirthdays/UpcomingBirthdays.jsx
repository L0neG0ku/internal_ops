import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Avatar from "../../ui/Avatar/Avatar.jsx";
import Icon from "../../../icons/Icon.jsx";
import { birthdays } from "../../../data/birthdays.js";
import "./UpcomingBirthdays.css";

export default function UpcomingBirthdays() {
  return (
    <Card className="birthdays">
      <SectionHeader
        title="Upcoming Birthdays"
        action={
          <button type="button" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </button>
        }
      />

      <div className="birthdays__row">
        <ul className="birthdays__list">
          {birthdays.map((child) => (
            <li key={child.id} className="birthdays__item">
              <Avatar initials={child.initials} tone={child.tone} size={38} />
              <span className="birthdays__text">
                <span className="birthdays__name" title={child.name}>
                  {child.name}
                </span>
                <span className="birthdays__note">{child.note}</span>
              </span>
            </li>
          ))}
        </ul>

        <button type="button" className="birthdays__next" aria-label="Show more birthdays">
          <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </Card>
  );
}
