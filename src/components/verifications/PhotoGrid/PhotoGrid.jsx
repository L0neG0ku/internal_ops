import Icon from "../../../icons/Icon.jsx";
import "./PhotoGrid.css";

/**
 * The facility photos.
 *
 * `url` is a presigned R2 link from the API. When storage isn't configured
 * yet it is null, and the tile falls back to a tinted placeholder so the
 * layout still reads correctly instead of showing a broken image.
 */
export default function PhotoGrid({ photos }) {
  if (!photos.length) {
    return <p className="photo-grid__none">No photos uploaded yet.</p>;
  }

  return (
    <ul className="photo-grid">
      {photos.map((photo) => (
        <li key={photo.id}>
          {photo.url ? (
            <a
              className="photo-grid__tile has-image"
              href={photo.url}
              target="_blank"
              rel="noreferrer noopener"
              title={`${photo.label} — open full size`}
            >
              <img src={photo.url} alt={photo.label} loading="lazy" />
              <span className="photo-grid__caption">{photo.label}</span>
              {photo.isCover ? <span className="photo-grid__cover">Cover</span> : null}
            </a>
          ) : (
            <span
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
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
