import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import ProgressBar from "../../ui/ProgressBar/ProgressBar.jsx";
import Icon from "../../../icons/Icon.jsx";
import { topCities } from "../../../data/cities.js";
import "./TopCities.css";

export default function TopCities() {
  const max = Math.max(...topCities.map((city) => city.value));

  return (
    <Card className="top-cities">
      <SectionHeader
        title="Top Cities"
        action={
          <button type="button" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </button>
        }
      />

      <ul className="top-cities__list">
        {topCities.map((city) => (
          <li key={city.id} className="top-cities__row">
            <span className="top-cities__name">{city.name}</span>
            <ProgressBar value={city.value} max={max} />
            <span className="top-cities__value">{city.value}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
