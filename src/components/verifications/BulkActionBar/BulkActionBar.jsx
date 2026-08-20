import { useState } from "react";
import Button from "../../ui/Button/Button.jsx";
import Checkbox from "../../ui/Checkbox/Checkbox.jsx";
import Icon from "../../../icons/Icon.jsx";
import "./BulkActionBar.css";

/**
 * Bulk assignment only.
 *
 * There is deliberately no "approve selected" here. The API refuses to
 * approve a centre until every required document is VERIFIED and all four
 * review stages are ticked, and a rejection has to carry a written reason.
 * Neither is something you can honestly do to twelve rows at once — so the
 * bulk bar does the one job that IS safe in bulk, and decisions stay in the
 * drawer where the reviewer can see what they are deciding on.
 */
export default function BulkActionBar({
  count,
  allChecked,
  someChecked,
  onToggleAll,
  reviewers = [],
  onAssign,
  onClear,
}) {
  const [reviewerId, setReviewerId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const disabled = count === 0;

  const handleAssign = async () => {
    if (!reviewerId) return;
    setAssigning(true);
    try {
      await onAssign(reviewerId);
      setReviewerId("");
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className={`bulk-bar ${count > 0 ? "is-active" : ""}`.trim()}>
      <Checkbox
        checked={allChecked}
        indeterminate={!allChecked && someChecked}
        onChange={onToggleAll}
        label="Select all rows on this page"
      />

      <span className="bulk-bar__count">
        {count} Selected
        {count > 0 ? (
          <button type="button" className="bulk-bar__clear" onClick={onClear}>
            clear
          </button>
        ) : null}
      </span>

      <div className="bulk-bar__actions">
        <label className="bulk-bar__select">
          <Icon name="userCheck" size={15} />
          <select
            value={reviewerId}
            onChange={(event) => setReviewerId(event.target.value)}
            disabled={disabled}
            aria-label="Reviewer to assign"
          >
            <option value="">Assign reviewer…</option>
            {reviewers.map((reviewer) => (
              <option key={reviewer.id} value={reviewer.id}>
                {reviewer.name}
                {reviewer.openAssignments ? ` — ${reviewer.openAssignments} open` : ""}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={14} />
        </label>

        <Button
          size="sm"
          variant="primary"
          icon="check"
          disabled={disabled || !reviewerId || assigning}
          onClick={handleAssign}
        >
          {assigning ? "Assigning…" : "Apply"}
        </Button>
      </div>
    </div>
  );
}
