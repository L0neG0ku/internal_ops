import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Badge from "../../ui/Badge/Badge.jsx";
import Icon from "../../../icons/Icon.jsx";
import { verificationQueue, pendingCount } from "../../../data/verifications.js";
import "./VerificationQueue.css";

export default function VerificationQueue() {
  return (
    <Card className="verification-queue">
      <SectionHeader
        title="Verification Queue"
        badge={<Badge tone="brand">{pendingCount} Pending</Badge>}
        action={
          <button type="button" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </button>
        }
      />

      <div className="verification-queue__scroll">
        <table className="verification-queue__table">
          <thead>
            <tr>
              <th>Daycare Name</th>
              <th>City</th>
              <th>Submitted On</th>
              <th>Status</th>
              <th className="is-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {verificationQueue.map((row) => (
              <tr key={row.id}>
                <td>
                  <div className="verification-queue__name">
                    <span className={`verification-queue__mark tone-${row.tone}`}>
                      <Icon name="building" size={15} />
                    </span>
                    {row.name}
                  </div>
                </td>
                <td className="is-muted">{row.city}</td>
                <td className="is-muted">{row.submittedOn}</td>
                <td>
                  <Badge tone="warning" size="sm">
                    {row.status}
                  </Badge>
                </td>
                <td className="is-right">
                  <button type="button" className="verification-queue__review">
                    Review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" className="verification-queue__footer">
        View all pending verifications
      </button>
    </Card>
  );
}
