import Icon from "../../../icons/Icon.jsx";
import "./PhotoGrid.css";

/**
 * Placeholder tiles stand in for the uploaded facility photos — no external
 * image hosts, so nothing breaks offline or once real uploads arrive.
 */
export default function PhotoGrid({ photos }) {
  return (
    <ul className="photo-grid">
      {photos.map((photo) => (
        <li key={photo.id}>
          <button
            type="button"
            className="photo-grid__tile"
            style={{
              background: `linear-gradient(140deg, hsl(${photo.hue} 62% 80%), hsl(${
                (photo.hue + 48) % 360
              } 55% 62%))`,
            }}
            title={photo.label}
          >
            <Icon name="image" size={16} />
            <span>{photo.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
