import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Icon from "../../../icons/Icon.jsx";
import { recentActivities } from "../../../data/activities.js";
import "./RecentActivities.css";

export default function RecentActivities() {
  return (
    <Card className="activities">
      <SectionHeader
        title="Recent Activities"
        action={
          <button type="button" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </button>
        }
      />

      <ul className="activities__list">
        {recentActivities.map((item) => (
          <li key={item.id} className={`activities__item tone-${item.tone}`}>
            <span className="activities__icon">
              <Icon name={item.icon} size={15} />
            </span>
            <div className="activities__text">
              <p className="activities__title">{item.title}</p>
              <p className="activities__meta">{item.meta}</p>
            </div>
            <span className="activities__time">{item.time}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
