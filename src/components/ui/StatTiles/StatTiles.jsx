import StatTile from "../StatTile/StatTile.jsx";
import "./StatTiles.css";

export default function StatTiles({ tiles }) {
  return (
    <div className="stat-tiles" style={{ "--tile-count": tiles.length }}>
      {tiles.map((tile) => (
        <StatTile key={tile.id} {...tile} />
      ))}
    </div>
  );
}
