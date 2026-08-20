import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../../ui/Card/Card.jsx";
import SectionHeader from "../../ui/SectionHeader/SectionHeader.jsx";
import Badge from "../../ui/Badge/Badge.jsx";
import Icon from "../../../icons/Icon.jsx";
import { ErrorState, TableSkeleton } from "../../ui/LoadState/LoadState.jsx";
import useApiResource from "../../../hooks/useApiResource.js";
import * as ops from "../../../api/ops.js";
import { mapQueueItem } from "../../../lib/mappers.js";
import "./VerificationQueue.css";

const TONES = {
  Pending: "warning",
  "In Review": "info",
  "Changes Requested": "brand",
};

/** The five oldest open requests — what an admin should look at first. */
export default function VerificationQueue() {
  const navigate = useNavigate();

  const { data, meta, loading, error, reload } = useApiResource(
    (signal) =>
      ops.listVerifications({ status: "PENDING", sort: "submitted_at", per_page: 5 }, { signal }),
    []
  );

  const rows = useMemo(() => (data || []).map(mapQueueItem), [data]);
  const pendingCount = meta?.total ?? rows.length;

  return (
    <Card className="verification-queue">
      <SectionHeader
        title="Verification Queue"
        badge={<Badge tone="brand">{pendingCount} Pending</Badge>}
        action={
          <Link to="/verifications" className="link-action">
            View all
            <Icon name="arrowRight" size={14} />
          </Link>
        }
      />

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <TableSkeleton rows={5} columns={4} />
      ) : rows.length === 0 ? (
        <p className="verification-queue__empty">
          Nothing is waiting for review. The queue is clear.
        </p>
      ) : (
        <div className="verification-queue__scroll">
          <table className="verification-queue__table">
            <thead>
              <tr>
                <th>Daycare Name</th>
                <th>City</th>
                <th>Submitted On</th>
                <th>Waiting</th>
                <th>Status</th>
                <th className="is-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="verification-queue__name">
                      <span className={`verification-queue__mark tone-${row.logo.tone}`}>
                        <Icon name={row.logo.icon} size={15} />
                      </span>
                      {row.name}
                    </div>
                  </td>
                  <td className="is-muted">{row.city}</td>
                  <td className="is-muted">{row.submittedOn.date}</td>
                  <td className={row.waitingDays > 7 ? "is-late" : "is-muted"}>
                    {row.waitingLabel}
                  </td>
                  <td>
                    <Badge tone={TONES[row.status] || "neutral"} size="sm">
                      {row.status}
                    </Badge>
                  </td>
                  <td className="is-right">
                    <button
                      type="button"
                      className="verification-queue__review"
                      onClick={() => navigate("/verifications")}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button
        type="button"
        className="verification-queue__footer"
        onClick={() => navigate("/verifications")}
      >
        View all pending verifications
      </button>
    </Card>
  );
}
