import Badge from "../Badge/Badge.jsx";
import { statusTones } from "../../../utils/statusTones.js";

export default function StatusPill({ status, size = "sm" }) {
  return (
    <Badge tone={statusTones[status] || "neutral"} size={size}>
      {status}
    </Badge>
  );
}
