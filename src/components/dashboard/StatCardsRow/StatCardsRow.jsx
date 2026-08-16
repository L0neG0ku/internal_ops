import StatCard from "../StatCard/StatCard.jsx";
import { statCards } from "../../../data/stats.js";
import "./StatCardsRow.css";

export default function StatCardsRow() {
  return (
    <div className="stat-cards-row">
      {statCards.map((card) => (
        <StatCard key={card.id} {...card} />
      ))}
    </div>
  );
}
