import { Link } from "react-router-dom";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import ProgressBar from "../../ui/ProgressBar/ProgressBar.jsx";
import Icon from "../../../icons/Icon.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import "./TopCities.css";

/** Centres per city, counted. Was `data/cities.js`. */
export default function TopCities() {
  const { data } = useApiResource((signal) => ops.reports("30d", { signal }), []);
  const cities = data?.top_cities ?? [];
  const max = Math.max(...cities.map((city) => city.centres), 1);

  return (
    <Card className="top-cities">
      <SectionHeader
        title="Top Cities"
        action={
          <Link to="/reports" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </Link>
        }
      />

      {cities.length ? (
        <ul className="top-cities__list">
          {cities.slice(0, 6).map((city) => (
            <li key={city.city} className="top-cities__row">
              <span className="top-cities__name">{city.city}</span>
              <ProgressBar value={city.centres} max={max} />
              <span className="top-cities__value">{city.centres}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="top-cities__empty">No centres registered yet.</p>
      )}
    </Card>
  );
}
